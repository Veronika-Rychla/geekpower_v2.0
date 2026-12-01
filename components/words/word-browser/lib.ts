import type { PartOfSpeech, WordCategory, WordView } from "@/lib/types";

/** The lesson filter's value for words that belong to no lesson. */
export const NO_LESSON = "none";

export interface WordFilters {
  query: string;
  category: WordCategory | "";
  partOfSpeech: PartOfSpeech | "";
  /** "" = any lesson, `NO_LESSON`, or a lesson's guid. */
  lesson: string;
}

export const NO_FILTERS: WordFilters = {
  query: "",
  category: "",
  partOfSpeech: "",
  lesson: "",
};

/** Lower case without diacritics, so "zavislost" finds "závislost". */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function matchesLesson(word: WordView, lesson: string): boolean {
  if (lesson === "") return true;
  if (lesson === NO_LESSON) return word.lessonGuid === null;
  return word.lessonGuid === lesson;
}

/** The words matching every filter; the search looks in both terms and the definition. */
export function filterWords(
  words: WordView[],
  filters: WordFilters,
): WordView[] {
  const query = normalize(filters.query.trim());
  return words.filter(
    (word) =>
      (!filters.category || word.categories.includes(filters.category)) &&
      (!filters.partOfSpeech || word.partOfSpeech === filters.partOfSpeech) &&
      matchesLesson(word, filters.lesson) &&
      (!query ||
        [word.english, word.czech, word.definition].some((text) =>
          normalize(text).includes(query),
        )),
  );
}

export function hasFilters(filters: WordFilters): boolean {
  return Object.values(filters).some((value) => value.trim() !== "");
}
