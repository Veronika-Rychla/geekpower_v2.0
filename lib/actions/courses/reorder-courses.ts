"use server";

import { eq } from "drizzle-orm";
import { db } from "@/app/database";
import { courses } from "@/lib/db/schema";
import { reorderStatements } from "@/lib/actions/reorder-statements";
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

  const inOrg = eq(courses.organizationGuid, org);
  const current = await db
    .select({ guid: courses.guid })
    .from(courses)
    .where(inOrg);
  if (
    !isSameSet(
      guids,
      current.map((row) => row.guid),
    )
  )
    return { error: (await errorMessages()).reorderConflict };

  await db.batch(reorderStatements(courses, inOrg, guids));

  revalidateLessonContent();
  return { success: true };
}
