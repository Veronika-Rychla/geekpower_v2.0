"use server";

import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import {
  guidSchema,
  errorMessages,
  parseOrThrow,
  parseForForm,
} from "@/lib/actions/input";
import { courseSchema, type CourseInput } from "@/lib/actions/courses/schemas";
import {
  type ContentResult,
  revalidateLessonContent,
  isUniqueViolation,
} from "@/lib/actions/lessons/content";

/** Adds a course at the end of the org's courses. */
export async function createCourse(input: CourseInput): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const e = await errorMessages();
  const parsed = parseForForm(courseSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, description, isDraft } = parsed.data;
  const org = teacher.organizationGuid;

  try {
    await sql`
      INSERT INTO content.courses (organization_guid, slug, title, description, is_draft, position)
      VALUES (${org}, ${slug}, ${title}, ${description}, ${isDraft},
              (SELECT COALESCE(MAX(position), 0) + 1 FROM content.courses WHERE organization_guid = ${org}))
    `;
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.courseSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: `/courses/${slug}` };
}

export async function updateCourse(
  guidInput: string,
  input: CourseInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const e = await errorMessages();
  const parsed = parseForForm(courseSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, description, isDraft } = parsed.data;

  try {
    const updated = await sql`
      UPDATE content.courses
      SET slug = ${slug}, title = ${title}, description = ${description},
          is_draft = ${isDraft}, updated_at = now()
      WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
      RETURNING guid
    `;
    if (updated.length === 0) throw new Error("Not found");
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.courseSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: `/courses/${slug}` };
}
