"use server";

import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { getDictionary } from "@/lib/dictionary";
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

/** Adds a section at the end of one of the org's Extras. Validated like a lesson section. */
export async function createExtraSection(
  extraGuidInput: string,
  input: SublessonInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const extraGuid = parseOrThrow(guidSchema, extraGuidInput);
  const dictionary = await getDictionary();
  const parsed = await parseSublessonInput(input, dictionary);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft, body } = parsed.data;

  let extraSlug: string;
  try {
    const [row] = await sql`
      INSERT INTO content.extra_sections (extra_guid, slug, title, body, is_draft, position, updated_by)
      SELECT e.guid, ${slug}, ${title}, ${body}, ${isDraft},
             (SELECT COALESCE(MAX(position), 0) + 1 FROM content.extra_sections WHERE extra_guid = e.guid),
             ${teacher.guid}
      FROM content.extras e
      WHERE e.guid = ${extraGuid} AND e.organization_guid = ${teacher.organizationGuid}
      RETURNING (SELECT slug FROM content.extras WHERE guid = ${extraGuid}) AS extra_slug
    `;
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

/** An earlier version's content, for the section editor to load in place of the current one. */
export async function getExtraSectionVersion(
  versionGuidInput: string,
): Promise<{ title: string; body: string } | null> {
  const teacher = await requireTeacher();
  const versionGuid = parseOrThrow(guidSchema, versionGuidInput);

  const [row] = await sql`
    SELECT v.title, v.body
    FROM content.extra_section_versions v
    JOIN content.extra_sections s ON s.guid = v.section_guid
    JOIN content.extras e ON e.guid = s.extra_guid
    WHERE v.guid = ${versionGuid} AND e.organization_guid = ${teacher.organizationGuid}
  `;
  return row ? { title: row.title as string, body: row.body as string } : null;
}

/** Deletes the section and its versions (FK cascade). */
export async function deleteExtraSection(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await sql`
    DELETE FROM content.extra_sections s
    USING content.extras e
    WHERE s.guid = ${guid} AND e.guid = s.extra_guid AND e.organization_guid = ${teacher.organizationGuid}
  `;

  revalidateExtras();
  return { success: true };
}
