"use server";

import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { getDictionary } from "@/lib/dictionary";
import { getEditableExtraSection } from "@/lib/extras";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import {
  type SublessonInput,
  parseSublessonInput,
} from "@/lib/actions/lessons/schemas";
import {
  type ContentResult,
  isUniqueViolation,
} from "@/lib/actions/lessons/content";
import { revalidateExtras } from "@/lib/actions/extras/revalidate";

/** How many earlier versions of each section content.extra_section_versions keeps. */
const VERSIONS_KEPT = 10;

/**
 * Saves a section. When the title or body changes, the content being replaced is
 * first copied to content.extra_section_versions (the CTE sees the row as it was
 * before the UPDATE), then versions beyond the newest VERSIONS_KEPT are dropped.
 */
export async function updateExtraSection(
  guidInput: string,
  input: SublessonInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const dictionary = await getDictionary();
  const parsed = await parseSublessonInput(input, dictionary);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft, body } = parsed.data;
  const org = teacher.organizationGuid;

  // Check the org up front: the snapshot CTE below would otherwise run even when the UPDATE matches nothing.
  if (!(await getEditableExtraSection(org, guid))) {
    throw new Error("Not found");
  }

  let extraSlug: string;
  try {
    const [updated] = await sql.transaction([
      sql`
        WITH snapshot AS (
          INSERT INTO content.extra_section_versions (section_guid, title, body, saved_at, saved_by)
          SELECT s.guid, s.title, s.body, COALESCE(s.updated_at, s.created_at), s.updated_by
          FROM content.extra_sections s
          JOIN content.extras e ON e.guid = s.extra_guid
          WHERE s.guid = ${guid} AND e.organization_guid = ${org}
            AND (s.title, s.body) IS DISTINCT FROM (${title}::text, ${body}::text)
        )
        UPDATE content.extra_sections s
        SET slug = ${slug}, title = ${title}, body = ${body}, is_draft = ${isDraft},
            updated_at = now(), updated_by = ${teacher.guid}
        FROM content.extras e
        WHERE s.guid = ${guid} AND e.guid = s.extra_guid AND e.organization_guid = ${org}
        RETURNING e.slug AS extra_slug
      `,
      sql`
        DELETE FROM content.extra_section_versions
        WHERE section_guid = ${guid}
          AND guid NOT IN (
            SELECT guid FROM content.extra_section_versions
            WHERE section_guid = ${guid}
            ORDER BY saved_at DESC
            LIMIT ${VERSIONS_KEPT}
          )
      `,
    ]);
    const [row] = updated;
    if (!row) throw new Error("Not found");
    extraSlug = row.extra_slug as string;
  } catch (error) {
    if (isUniqueViolation(error))
      return { error: dictionary.errors.extraSectionSlugTaken };
    throw error;
  }

  revalidateExtras();
  return { success: true, href: `/extra/${extraSlug}/${slug}` };
}
