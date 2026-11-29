"use server";

import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { errorMessages, parseOrThrow } from "@/lib/actions/input";
import {
  type ReorderResult,
  orderSchema,
  isSameSet,
} from "@/lib/actions/ordering";
import { revalidateLessonContent } from "@/lib/actions/lessons/content";

/** Sets the display order of the org's courses to `guidsInput` (every course's guid, drafts included). */
export async function reorderCourses(
  guidsInput: string[],
): Promise<ReorderResult> {
  const teacher = await requireTeacher();
  const guids = parseOrThrow(orderSchema, guidsInput);
  const org = teacher.organizationGuid;

  const current =
    await sql`SELECT guid::text AS guid FROM content.courses WHERE organization_guid = ${org}`;
  if (
    !isSameSet(
      guids,
      current.map((row) => row.guid as string),
    )
  )
    return { error: (await errorMessages()).reorderConflict };

  // Shift above the maximum first, then number 1..n (see lessons/reorder.ts).
  await sql.transaction([
    sql`
      UPDATE content.courses
      SET position = position + (SELECT MAX(position) FROM content.courses WHERE organization_guid = ${org})
      WHERE organization_guid = ${org}
    `,
    sql`
      UPDATE content.courses c
      SET position = o.position
      FROM unnest(${guids}::text[]) WITH ORDINALITY AS o(guid, position)
      WHERE c.guid::text = o.guid AND c.organization_guid = ${org}
    `,
  ]);

  revalidateLessonContent();
  return { success: true };
}
