"use server";

import { sql } from "@/app/database";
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

  await sql`
    DELETE FROM content.courses c
    WHERE c.guid = ${guid} AND c.organization_guid = ${teacher.organizationGuid}
      AND NOT EXISTS (SELECT 1 FROM content.lessons l WHERE l.course_guid = c.guid)
  `;

  revalidateLessonContent();
  return { success: true };
}
