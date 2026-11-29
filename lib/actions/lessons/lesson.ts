"use server";

import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import {
  guidSchema,
  errorMessages,
  parseOrThrow,
  parseForForm,
} from "@/lib/actions/input";
import {
  lessonDetailsSchema,
  type LessonDetailsInput,
} from "@/lib/actions/lessons/schemas";
import {
  type ContentResult,
  revalidateLessonContent,
  isUniqueViolation,
} from "@/lib/actions/lessons/content";

/** Adds a lesson at the end of one of the org's courses. */
export async function createLesson(
  input: LessonDetailsInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const e = await errorMessages();
  const parsed = parseForForm(lessonDetailsSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft, courseGuid } = parsed.data;

  try {
    const created = await sql`
      INSERT INTO content.lessons (organization_guid, course_guid, slug, title, is_draft, position)
      SELECT c.organization_guid, c.guid, ${slug}, ${title}, ${isDraft},
             (SELECT COALESCE(MAX(position), 0) + 1 FROM content.lessons WHERE course_guid = c.guid)
      FROM content.courses c
      WHERE c.guid = ${courseGuid} AND c.organization_guid = ${teacher.organizationGuid}
      RETURNING guid
    `;
    if (created.length === 0) throw new Error("Not found");
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.lessonSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: "/courses" };
}

/** Deletes the lesson with its sections and every student's progress in it (FK cascades). */
export async function deleteLesson(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await sql`
    DELETE FROM content.lessons
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
  `;

  revalidateLessonContent();
  return { success: true };
}
