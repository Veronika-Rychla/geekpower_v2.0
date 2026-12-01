import "server-only";

import { sql } from "@/app/database";
import type { PartOfSpeech, WordCategory, WordView } from "@/lib/types";

/** The org's dictionary, alphabetically by the English term. */
export async function getWords(organizationGuid: string): Promise<WordView[]> {
  const rows = await sql`
    SELECT guid, english, czech, czech_alternatives, pronunciation, definition, examples, lesson_guid, categories, part_of_speech
    FROM content.words
    WHERE organization_guid = ${organizationGuid}
    ORDER BY lower(english), lower(czech)
  `;

  return rows.map((row) => ({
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
  }));
}
