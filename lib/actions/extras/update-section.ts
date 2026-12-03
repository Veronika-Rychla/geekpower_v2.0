"use server";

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
import { saveExtraSection } from "@/lib/actions/extras/save-section";

/** Saves a section, keeping the content it replaces as a version (see `saveExtraSection`). */
export async function updateExtraSection(
  guidInput: string,
  input: SublessonInput,
): Promise<ContentResult> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const dictionary = await getDictionary();
  const parsed = await parseSublessonInput(input, dictionary);
  if ("error" in parsed) return parsed;
  const { slug } = parsed.data;

  // Check the org up front, for a "Not found" rather than nothing saved.
  if (!(await getEditableExtraSection(teacher.organizationGuid, guid))) {
    throw new Error("Not found");
  }

  let extraSlug: string | null;
  try {
    extraSlug = await saveExtraSection(guid, teacher, parsed.data);
  } catch (error) {
    if (isUniqueViolation(error))
      return { error: dictionary.errors.extraSectionSlugTaken };
    throw error;
  }
  if (!extraSlug) throw new Error("Not found");

  revalidateExtras();
  return { success: true, href: `/extra/${extraSlug}/${slug}` };
}
