"use server";

import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { getExtraSummary } from "@/lib/extras";
import { guidSchema, errorMessages, parseOrThrow } from "@/lib/actions/input";
import {
  type ReorderResult,
  orderSchema,
  isSameSet,
} from "@/lib/actions/ordering";
import { revalidateExtras } from "@/lib/actions/extras/revalidate";

// Shift above the maximum first, then number 1..n (see lessons/reorder.ts).

/** Sets the display order of the org's Extras to `guidsInput` (every Extra's guid, drafts included). */
export async function reorderExtras(
  guidsInput: string[],
): Promise<ReorderResult> {
  const teacher = await requireTeacher();
  const guids = parseOrThrow(orderSchema, guidsInput);
  const org = teacher.organizationGuid;

  const current =
    await sql`SELECT guid::text AS guid FROM content.extras WHERE organization_guid = ${org}`;
  const currentGuids = current.map((row) => row.guid as string);
  if (!isSameSet(guids, currentGuids))
    return { error: (await errorMessages()).reorderConflict };

  await sql.transaction([
    sql`
      UPDATE content.extras
      SET position = position + (SELECT MAX(position) FROM content.extras WHERE organization_guid = ${org})
      WHERE organization_guid = ${org}
    `,
    sql`
      UPDATE content.extras e
      SET position = o.position
      FROM unnest(${guids}::text[]) WITH ORDINALITY AS o(guid, position)
      WHERE e.guid::text = o.guid AND e.organization_guid = ${org}
    `,
  ]);

  revalidateExtras();
  return { success: true };
}

/** Sets the display order of an Extra's sections to `guidsInput` (every section's guid, drafts included). */
export async function reorderExtraSections(
  extraGuidInput: string,
  guidsInput: string[],
): Promise<ReorderResult> {
  const teacher = await requireTeacher();
  const extraGuid = parseOrThrow(guidSchema, extraGuidInput);
  const guids = parseOrThrow(orderSchema, guidsInput);

  if (!(await getExtraSummary(teacher.organizationGuid, extraGuid))) {
    throw new Error("Not found");
  }

  const current =
    await sql`SELECT guid::text AS guid FROM content.extra_sections WHERE extra_guid = ${extraGuid}`;
  const currentGuids = current.map((row) => row.guid as string);
  if (!isSameSet(guids, currentGuids))
    return { error: (await errorMessages()).reorderConflict };

  await sql.transaction([
    sql`
      UPDATE content.extra_sections
      SET position = position + (SELECT MAX(position) FROM content.extra_sections WHERE extra_guid = ${extraGuid})
      WHERE extra_guid = ${extraGuid}
    `,
    sql`
      UPDATE content.extra_sections s
      SET position = o.position
      FROM unnest(${guids}::text[]) WITH ORDINALITY AS o(guid, position)
      WHERE s.extra_guid = ${extraGuid} AND s.guid::text = o.guid
    `,
  ]);

  revalidateExtras();
  return { success: true };
}
