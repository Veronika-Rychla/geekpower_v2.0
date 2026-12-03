"use server";

import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { lessons, sublessons } from "@/lib/db/schema";
import { reorderStatements } from "@/lib/actions/reorder-statements";
import { requireTeacher } from "@/lib/guards";
import { getLessonSummary } from "@/lib/lessons";
import { guidSchema, errorMessages, parseOrThrow } from "@/lib/actions/input";
import {
  type ReorderResult,
  orderSchema,
  isSameSet,
} from "@/lib/actions/ordering";
import { revalidateLessonContent } from "@/lib/actions/lessons/content";

/** Sets the display order of a course's lessons to `guidsInput` (every lesson's guid, drafts included). */
export async function reorderLessons(
  courseGuidInput: string,
  guidsInput: string[],
): Promise<ReorderResult> {
  const teacher = await requireTeacher();
  const courseGuid = parseOrThrow(guidSchema, courseGuidInput);
  const guids = parseOrThrow(orderSchema, guidsInput);
  const org = teacher.organizationGuid;

  // Another org's course has no lessons here, so nothing below can touch it.
  const inCourse = and(
    eq(lessons.courseGuid, courseGuid),
    eq(lessons.organizationGuid, org),
  );
  const current = await db
    .select({ guid: lessons.guid })
    .from(lessons)
    .where(inCourse);
  if (
    !isSameSet(
      guids,
      current.map((row) => row.guid),
    )
  )
    return { error: (await errorMessages()).reorderConflict };

  await db.batch(reorderStatements(lessons, inCourse, guids));

  revalidateLessonContent();
  return { success: true };
}

/** Sets the display order of a lesson's sections to `guidsInput` (every section's guid, drafts included). */
export async function reorderSublessons(
  lessonGuidInput: string,
  guidsInput: string[],
): Promise<ReorderResult> {
  const teacher = await requireTeacher();
  const lessonGuid = parseOrThrow(guidSchema, lessonGuidInput);
  const guids = parseOrThrow(orderSchema, guidsInput);

  if (!(await getLessonSummary(teacher.organizationGuid, lessonGuid))) {
    throw new Error("Not found");
  }

  const inLesson = eq(sublessons.lessonGuid, lessonGuid);
  const current = await db
    .select({ guid: sublessons.guid })
    .from(sublessons)
    .where(inLesson);
  if (
    !isSameSet(
      guids,
      current.map((row) => row.guid),
    )
  )
    return { error: (await errorMessages()).reorderConflict };

  await db.batch(reorderStatements(sublessons, inLesson, guids));

  revalidateLessonContent();
  return { success: true };
}
