"use server";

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
import { saveSublesson } from "@/lib/actions/lessons/save-sublesson";

/** Saves a section, keeping the content it replaces as a version (see `saveSublesson`). */
export async function updateSublesson(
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
  if (!(await getEditableSublesson(teacher.organizationGuid, guid))) {
    throw new Error("Not found");
  }

  let lessonSlug: string | null;
  try {
    lessonSlug = await saveSublesson(guid, teacher, parsed.data);
  } catch (error) {
    if (isUniqueViolation(error))
      return { error: dictionary.errors.sectionSlugTaken };
    throw error;
  }
  if (!lessonSlug) throw new Error("Not found");

  revalidateLessonContent();
  return { success: true, href: `/lessons/${lessonSlug}/${slug}` };
}
