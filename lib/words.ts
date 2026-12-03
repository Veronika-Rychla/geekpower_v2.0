import "server-only";

import { sql } from "@/app/database";
import type { PartOfSpeech, WordCategory, WordView } from "@/lib/types";

function toWordView(row: Record<string, unknown>): WordView {
  return {
    guid: row.guid as string,
    english: row.english as string,
    czech: row.czech as string,
    czechAlternatives: row.czech_alternatives as string[],
    pronunciation: row.pronunciation as string,
    definition: row.definition as string,
    examples: row.examples as string[],
    lessonGuid: row.lesson_guid as string | null,
    categories: row.categories as WordCategory[],
    partOfSpeech: row.part_of_speech as PartOfSpeech,
  };
}

/** The org's dictionary, alphabetically by the English term. */
export async function getWords(organizationGuid: string): Promise<WordView[]> {
  const rows = await sql`
    SELECT guid, english, czech, czech_alternatives, pronunciation, definition, examples, lesson_guid, categories, part_of_speech
    FROM content.words
    WHERE organization_guid = ${organizationGuid}
    ORDER BY lower(english), lower(czech)
  `;
  return rows.map(toWordView);
}

/**
 * The words of each given lesson, alphabetically, by lesson guid. A lesson
 * without words has an empty list. Pass only lessons this user can open.
 */
export async function getWordsByLesson(
  organizationGuid: string,
  lessonGuids: string[],
): Promise<Record<string, WordView[]>> {
  const rows = await sql`
    SELECT guid, english, czech, czech_alternatives, pronunciation, definition, examples, lesson_guid, categories, part_of_speech
    FROM content.words
    WHERE organization_guid = ${organizationGuid}
      AND lesson_guid = ANY(${lessonGuids})
    ORDER BY lower(english), lower(czech)
  `;
  const byLesson: Record<string, WordView[]> = Object.fromEntries(
    lessonGuids.map((guid) => [guid, []]),
  );
  for (const word of rows.map(toWordView)) {
    byLesson[word.lessonGuid!].push(word);
  }
  return byLesson;
}
