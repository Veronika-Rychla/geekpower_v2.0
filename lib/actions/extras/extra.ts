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
  isUniqueViolation,
} from "@/lib/actions/lessons/content";
import { revalidateExtras } from "@/lib/actions/extras/revalidate";

/** Adds an Extra at the end of the org's Extras. Its fields are a lesson's: title, name in URL, draft. */
export async function createExtra(input: LessonInput): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const e = await errorMessages();
  const parsed = parseForForm(lessonSchema(e), input);
  if ("error" in parsed) return parsed;
  const { title, slug, isDraft } = parsed.data;
  const org = teacher.organizationGuid;

  try {
    await sql`
      INSERT INTO content.extras (organization_guid, slug, title, is_draft, position)
      VALUES (${org}, ${slug}, ${title}, ${isDraft},
              (SELECT COALESCE(MAX(position), 0) + 1 FROM content.extras WHERE organization_guid = ${org}))
    `;
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.extraSlugTaken };
    throw error;
  }

  revalidateExtras();
  return { success: true, href: "/extra" };
}

export async function updateExtra(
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
      UPDATE content.extras
      SET slug = ${slug}, title = ${title}, is_draft = ${isDraft}, updated_at = now()
      WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
      RETURNING guid
    `;
    if (updated.length === 0) throw new Error("Not found");
  } catch (error) {
    if (isUniqueViolation(error)) return { error: e.extraSlugTaken };
    throw error;
  }

  revalidateExtras();
  return { success: true, href: "/extra" };
}

/** Deletes the Extra with its sections and their versions (FK cascades). */
export async function deleteExtra(
  guidInput: string,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await sql`
    DELETE FROM content.extras
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
  `;

  revalidateExtras();
  return { success: true };
}
