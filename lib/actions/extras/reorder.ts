"use server";

import { eq } from "drizzle-orm";
import { db } from "@/app/database";
import { extraSections, extras } from "@/lib/db/schema";
import { reorderStatements } from "@/lib/actions/reorder-statements";
import { requireTeacher } from "@/lib/guards";
import { getExtraSummary } from "@/lib/extras";
import { guidSchema, errorMessages, parseOrThrow } from "@/lib/actions/input";
import {
  type ReorderResult,
  orderSchema,
  isSameSet,
} from "@/lib/actions/ordering";
import { revalidateExtras } from "@/lib/actions/extras/revalidate";

/** Sets the display order of the org's Extras to `guidsInput` (every Extra's guid, drafts included). */
export async function reorderExtras(
  guidsInput: string[],
): Promise<ReorderResult> {
  const teacher = await requireTeacher();
  const guids = parseOrThrow(orderSchema, guidsInput);
  const org = teacher.organizationGuid;

  const inOrg = eq(extras.organizationGuid, org);
  const current = await db
    .select({ guid: extras.guid })
    .from(extras)
    .where(inOrg);
  const currentGuids = current.map((row) => row.guid);
  if (!isSameSet(guids, currentGuids))
    return { error: (await errorMessages()).reorderConflict };

  await db.batch(reorderStatements(extras, inOrg, guids));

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

  const inExtra = eq(extraSections.extraGuid, extraGuid);
  const current = await db
    .select({ guid: extraSections.guid })
    .from(extraSections)
    .where(inExtra);
  const currentGuids = current.map((row) => row.guid);
  if (!isSameSet(guids, currentGuids))
    return { error: (await errorMessages()).reorderConflict };

  await db.batch(reorderStatements(extraSections, inExtra, guids));

  revalidateExtras();
  return { success: true };
}
