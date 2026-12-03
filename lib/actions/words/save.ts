"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { words } from "@/lib/db/schema";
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

/** A validated word as `content.words` columns. */
function wordColumns(word: WordInput) {
  return {
    english: word.english,
    czech: word.czech,
    czechAlternatives: word.czechAlternatives,
    pronunciation: word.pronunciation,
    definition: word.definition,
    examples: word.examples,
    lessonGuid: word.lessonGuid,
    categories: word.categories,
    partOfSpeech: word.partOfSpeech,
  };
}

export async function createWord(input: WordInput): Promise<SaveResult> {
  const teacher = await requireTeacher();
  const parsed = parseForForm(wordSchema(await errorMessages()), input);
  if ("error" in parsed) return parsed;
  const word = parsed.data;
  await assertLessonInOrg(word.lessonGuid, teacher.organizationGuid);

  await db.insert(words).values({
    ...wordColumns(word),
    organizationGuid: teacher.organizationGuid,
    updatedBy: teacher.guid,
  });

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

  await db
    .update(words)
    .set({
      ...wordColumns(word),
      updatedAt: sql`now()`,
      updatedBy: teacher.guid,
    })
    .where(
      and(
        eq(words.guid, guid),
        eq(words.organizationGuid, teacher.organizationGuid),
      ),
    );

  revalidatePath("/dictionary");
  revalidatePath("/courses", "layout");
  return { success: true };
}
