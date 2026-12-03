"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import type { WordInput } from "@/lib/types";
import {
  errorMessages,
  guidSchema,
  parseForForm,
  parseOrThrow,
} from "@/lib/actions/input";
import { assertLessonInOrg } from "./lesson";
import { wordSchema } from "./schema";

type SaveResult = { error: string } | { success: true };

export async function createWord(input: WordInput): Promise<SaveResult> {
  const teacher = await requireTeacher();
  const parsed = parseForForm(wordSchema(await errorMessages()), input);
  if ("error" in parsed) return parsed;
  const word = parsed.data;
  await assertLessonInOrg(word.lessonGuid, teacher.organizationGuid);

  await sql`
    INSERT INTO content.words (
      organization_guid, english, czech, czech_alternatives, pronunciation, definition, examples,
      lesson_guid, categories, part_of_speech, updated_by
    )
    VALUES (
      ${teacher.organizationGuid}, ${word.english}, ${word.czech}, ${word.czechAlternatives}, ${word.pronunciation},
      ${word.definition}, ${word.examples}, ${word.lessonGuid}, ${word.categories},
      ${word.partOfSpeech}, ${teacher.guid}
    )
  `;

  revalidatePath("/dictionary");
  revalidatePath("/courses", "layout");
  return { success: true };
}

export async function updateWord(
  guidInput: string,
  input: WordInput,
): Promise<SaveResult> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const parsed = parseForForm(wordSchema(await errorMessages()), input);
  if ("error" in parsed) return parsed;
  const word = parsed.data;
  await assertLessonInOrg(word.lessonGuid, teacher.organizationGuid);

  await sql`
    UPDATE content.words
    SET english = ${word.english}, czech = ${word.czech}, czech_alternatives = ${word.czechAlternatives},
      pronunciation = ${word.pronunciation},
      definition = ${word.definition}, examples = ${word.examples}, lesson_guid = ${word.lessonGuid},
      categories = ${word.categories}, part_of_speech = ${word.partOfSpeech},
      updated_at = now(), updated_by = ${teacher.guid}
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
  `;

  revalidatePath("/dictionary");
  revalidatePath("/courses", "layout");
  return { success: true };
}
