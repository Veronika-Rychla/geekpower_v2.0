"use server";

import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { getDictionary } from "@/lib/dictionary";
import { getEditableSublesson } from "@/lib/lessons";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import {
  type SublessonInput,
  parseSublessonInput,
} from "@/lib/actions/lessons/schemas";
import {
  type ContentResult,
  revalidateLessonContent,
  isUniqueViolation,
} from "@/lib/actions/lessons/content";

/** How many earlier versions of each section content.sublesson_versions keeps. */
const SUBLESSON_VERSIONS_KEPT = 10;

/**
 * Saves a section. When the title or body changes, the content being replaced is
 * first copied to content.sublesson_versions (the CTE sees the row as it was before
 * the UPDATE), then versions beyond the newest SUBLESSON_VERSIONS_KEPT are dropped.
 */
export async function updateSublesson(
  guidInput: string,
  input: SublessonInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const dictionary = await getDictionary();
  const parsed = await parseSublessonInput(input, dictionary);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft, body } = parsed.data;

  // Check the org up front: the snapshot CTE below would otherwise run even when the UPDATE matches nothing.
  if (!(await getEditableSublesson(teacher.organizationGuid, guid))) {
    throw new Error("Not found");
  }

  let lessonSlug: string;
  try {
    const [updated] = await sql.transaction([
      sql`
        WITH snapshot AS (
          INSERT INTO content.sublesson_versions (sublesson_guid, title, body, saved_at, saved_by)
          SELECT s.guid, s.title, s.body, COALESCE(s.updated_at, s.created_at), s.updated_by
          FROM content.sublessons s
          JOIN content.lessons l ON l.guid = s.lesson_guid
          WHERE s.guid = ${guid} AND l.organization_guid = ${teacher.organizationGuid}
            AND (s.title, s.body) IS DISTINCT FROM (${title}::text, ${body}::text)
        )
        UPDATE content.sublessons s
        SET slug = ${slug}, title = ${title}, body = ${body}, is_draft = ${isDraft},
            updated_at = now(), updated_by = ${teacher.guid}
        FROM content.lessons l
        WHERE s.guid = ${guid} AND l.guid = s.lesson_guid AND l.organization_guid = ${teacher.organizationGuid}
        RETURNING l.slug AS lesson_slug
      `,
      sql`
        DELETE FROM content.sublesson_versions
        WHERE sublesson_guid = ${guid}
          AND guid NOT IN (
            SELECT guid FROM content.sublesson_versions
            WHERE sublesson_guid = ${guid}
            ORDER BY saved_at DESC
            LIMIT ${SUBLESSON_VERSIONS_KEPT}
          )
      `,
    ]);
    const [row] = updated;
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
