import type { PartOfSpeech, WordCategory, WordView } from "@/lib/types";

/** The lesson filter's value for words that belong to no lesson. */
export const NO_LESSON = "none";

/** Each list is "any" while empty, else a word must match one of its values. */
export interface WordFilters {
  query: string;
  categories: WordCategory[];
  partsOfSpeech: PartOfSpeech[];
  /** Lesson guids, and `NO_LESSON` for words without one. */
  lessons: string[];
}

export const NO_FILTERS: WordFilters = {
  query: "",
  categories: [],
  partsOfSpeech: [],
  lessons: [],
};

/** Lower case without diacritics, so "zavislost" finds "závislost". */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** True when nothing is picked, or the value is one of the picked. */
function matchesAny<T>(picked: T[], ...values: T[]): boolean {
  return picked.length === 0 || values.some((value) => picked.includes(value));
}

/** The words matching every filter; the search looks in the terms, the Czech alternatives and the definition. */
export function filterWords(
  words: WordView[],
  filters: WordFilters,
): WordView[] {
  const query = normalize(filters.query.trim());
  return words.filter(
    (word) =>
      matchesAny(filters.categories, ...word.categories) &&
      matchesAny(filters.partsOfSpeech, word.partOfSpeech) &&
      matchesAny(filters.lessons, word.lessonGuid ?? NO_LESSON) &&
      (!query ||
        [
          word.english,
          word.czech,
          ...word.czechAlternatives,
          word.definition,
        ].some((text) => normalize(text).includes(query))),
  );
}

export function hasFilters(filters: WordFilters): boolean {
  return (
    filters.query.trim() !== "" ||
    filters.categories.length > 0 ||
    filters.partsOfSpeech.length > 0 ||
    filters.lessons.length > 0
  );
}
