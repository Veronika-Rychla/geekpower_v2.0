"use server";

import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import {
  guidSchema,
  errorMessages,
  parseOrThrow,
  parseForForm,
} from "@/lib/actions/input";
import { lessonSchema, type LessonInput } from "@/lib/actions/lessons/schemas";
import {
  type ContentResult,
  revalidateLessonContent,
  isUniqueViolation,
} from "@/lib/actions/lessons/content";

export async function createLesson(input: LessonInput): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const e = await errorMessages();
  const parsed = parseForForm(lessonSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft } = parsed.data;
  const org = teacher.organizationGuid;

  try {
    await sql`
      INSERT INTO content.lessons (organization_guid, slug, title, is_draft, position)
      VALUES (${org}, ${slug}, ${title}, ${isDraft},
              (SELECT COALESCE(MAX(position), 0) + 1 FROM content.lessons WHERE organization_guid = ${org}))
    `;
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.lessonSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: "/lessons" };
}

export async function updateLesson(
  guidInput: string,
  input: LessonInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const e = await errorMessages();
  const parsed = parseForForm(lessonSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft } = parsed.data;

  try {
    const updated = await sql`
      UPDATE content.lessons
      SET slug = ${slug}, title = ${title}, is_draft = ${isDraft}, updated_at = now()
      WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
      RETURNING guid
    `;
    if (updated.length === 0) throw new Error("Not found");
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.lessonSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: "/lessons" };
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
