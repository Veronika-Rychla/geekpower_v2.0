import "server-only";

import { and, eq, inArray, sql, type SQL } from "drizzle-orm";
import { db } from "@/app/database";
import { words } from "@/lib/db/schema";
import type { PartOfSpeech, WordCategory, WordView } from "@/lib/types";

/** The `content.words` columns of a `WordView`, for selects that join other tables. */
export const wordViewColumns = {
  guid: words.guid,
  english: words.english,
  czech: words.czech,
  czechAlternatives: words.czechAlternatives,
  pronunciation: words.pronunciation,
  definition: words.definition,
  examples: words.examples,
  lessonGuid: words.lessonGuid,
  categories: words.categories,
  partOfSpeech: words.partOfSpeech,
};

type WordRow = Omit<WordView, "categories" | "partOfSpeech"> & {
  categories: string[];
  partOfSpeech: string;
};

/** A selected `wordViewColumns` row as a `WordView`. */
export function toWordView(row: WordRow): WordView {
  return {
    ...row,
    categories: row.categories as WordCategory[],
    partOfSpeech: row.partOfSpeech as PartOfSpeech,
  };
}

/** The org's words matching `where`, alphabetically by the English term. */
async function selectWords(
  organizationGuid: string,
  where?: SQL,
): Promise<WordView[]> {
  const rows = await db
    .select(wordViewColumns)
    .from(words)
    .where(and(eq(words.organizationGuid, organizationGuid), where))
    .orderBy(sql`lower(${words.english})`, sql`lower(${words.czech})`);
  return rows.map(toWordView);
}

/** The org's dictionary, alphabetically by the English term. */
export async function getWords(organizationGuid: string): Promise<WordView[]> {
  return selectWords(organizationGuid);
}

/**
 * The words of each given lesson, alphabetically, by lesson guid. A lesson
 * without words has an empty list. Pass only lessons this user can open.
 */
export async function getWordsByLesson(
  organizationGuid: string,
  lessonGuids: string[],
): Promise<Record<string, WordView[]>> {
  const byLesson: Record<string, WordView[]> = Object.fromEntries(
    lessonGuids.map((guid) => [guid, []]),
  );
  if (lessonGuids.length === 0) return byLesson;
  const rows = await selectWords(
    organizationGuid,
    inArray(words.lessonGuid, lessonGuids),
  );
  for (const word of rows) {
    byLesson[word.lessonGuid!].push(word);
  }
  return byLesson;
}
