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

/**
 * Saves a lesson's fields. Moving it to another course puts it at the end there;
 * its sections, unlocks and progress come along.
 */
export async function updateLesson(
  guidInput: string,
  input: LessonDetailsInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const e = await errorMessages();
  const parsed = parseForForm(lessonDetailsSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft, courseGuid } = parsed.data;
  const org = teacher.organizationGuid;

  try {
    const updated = await sql`
      UPDATE content.lessons l
      SET slug = ${slug}, title = ${title}, is_draft = ${isDraft}, updated_at = now(),
          course_guid = c.guid,
          position = CASE
            WHEN l.course_guid = c.guid THEN l.position
            ELSE (SELECT COALESCE(MAX(position), 0) + 1 FROM content.lessons WHERE course_guid = c.guid)
          END
      FROM content.courses c
      WHERE l.guid = ${guid} AND l.organization_guid = ${org}
        AND c.guid = ${courseGuid} AND c.organization_guid = ${org}
      RETURNING l.guid
    `;
    if (updated.length === 0) throw new Error("Not found");
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.lessonSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: "/courses" };
}
