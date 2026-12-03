"use server";

import { and, eq, notExists } from "drizzle-orm";
import { db } from "@/app/database";
import { courses, lessons } from "@/lib/db/schema";
import { requireTeacher } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { revalidateLessonContent } from "@/lib/actions/lessons/content";

/**
 * Deletes an empty course. One that has lessons stays: the page only offers this
 * for empty courses, so a lesson added meanwhile just shows up on the refresh.
 */
export async function deleteCourse(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await db
    .delete(courses)
    .where(
      and(
        eq(courses.guid, guid),
        eq(courses.organizationGuid, teacher.organizationGuid),
        notExists(
          db.select().from(lessons).where(eq(lessons.courseGuid, courses.guid)),
        ),
      ),
    );

  revalidateLessonContent();
  return { success: true };
}
