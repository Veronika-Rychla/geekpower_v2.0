"use server";

import { z } from "zod";
import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { getDictionary } from "@/lib/dictionary";
import { compileLessonSource } from "@/lib/mdx/lesson-mdx";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import {
  SUBLESSON_BODY_MAX_LENGTH,
  type SublessonInput,
  parseSublessonInput,
} from "@/lib/actions/lessons/schemas";
import {
  type ContentResult,
  revalidateLessonContent,
  isUniqueViolation,
} from "@/lib/actions/lessons/content";

/** Compiles a section for the editor's live preview, or returns the compile error to show instead. */
export async function previewSublesson(
  sourceInput: string,
): Promise<{ compiledSource: string } | { error: string }> {
  await requireTeacher();
  const source = parseOrThrow(
    z.string().max(SUBLESSON_BODY_MAX_LENGTH),
    sourceInput,
  );

  const result = await compileLessonSource(source, (await getDictionary()).mdx);
  return "error" in result ? result : { compiledSource: result.compiledSource };
}

export async function createSublesson(
  lessonGuidInput: string,
  input: SublessonInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const lessonGuid = parseOrThrow(guidSchema, lessonGuidInput);
  const dictionary = await getDictionary();
  const parsed = await parseSublessonInput(input, dictionary);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft, body } = parsed.data;

  let lessonSlug: string;
  try {
    const [row] = await sql`
      INSERT INTO content.sublessons (lesson_guid, slug, title, body, is_draft, position, updated_by)
      SELECT l.guid, ${slug}, ${title}, ${body}, ${isDraft},
             (SELECT COALESCE(MAX(position), 0) + 1 FROM content.sublessons WHERE lesson_guid = l.guid),
             ${teacher.guid}
      FROM content.lessons l
      WHERE l.guid = ${lessonGuid} AND l.organization_guid = ${teacher.organizationGuid}
      RETURNING (SELECT slug FROM content.lessons WHERE guid = ${lessonGuid}) AS lesson_slug
    `;
    if (!row) throw new Error("Not found");
    lessonSlug = row.lesson_slug as string;
  } catch (error) {
    if (isUniqueViolation(error))
      return { error: dictionary.errors.sectionSlugTaken };
    throw error;
  }

  revalidateLessonContent();
  return { success: true, href: `/lessons/${lessonSlug}/${slug}` };
}

/** An earlier version's content, for the section editor to load in place of the current one. */
export async function getSublessonVersion(
  versionGuidInput: string,
): Promise<{ title: string; body: string } | null> {
  const teacher = await requireTeacher();
  const versionGuid = parseOrThrow(guidSchema, versionGuidInput);

  const [row] = await sql`
    SELECT v.title, v.body
    FROM content.sublesson_versions v
    JOIN content.sublessons s ON s.guid = v.sublesson_guid
    JOIN content.lessons l ON l.guid = s.lesson_guid
    WHERE v.guid = ${versionGuid} AND l.organization_guid = ${teacher.organizationGuid}
  `;
  return row ? { title: row.title as string, body: row.body as string } : null;
}

/** Deletes the section and every student's progress in it (FK cascades). */
export async function deleteSublesson(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await sql`
    DELETE FROM content.sublessons s
    USING content.lessons l
    WHERE s.guid = ${guid} AND l.guid = s.lesson_guid AND l.organization_guid = ${teacher.organizationGuid}
  `;

  revalidateLessonContent();
  return { success: true };
}
