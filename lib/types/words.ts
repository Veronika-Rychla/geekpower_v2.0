/** A word's field of IT. Stored in English, translated only for display (`words.categories`). */
export const WORD_CATEGORIES = [
  "general",
  "frontend",
  "backend",
  "qa",
  "security",
  "bi",
  "data",
  "devops",
  "ai",
] as const;

export type WordCategory = (typeof WORD_CATEGORIES)[number];

/** Stored in English, translated only for display (`words.partsOfSpeech`). */
export const PARTS_OF_SPEECH = [
  "noun",
  "verb",
  "adjective",
  "adverb",
  "pronoun",
  "preposition",
  "conjunction",
  "phrase",
  "abbreviation",
] as const;

export type PartOfSpeech = (typeof PARTS_OF_SPEECH)[number];

/** In a lesson filter: words that belong to no lesson. */
export const NO_LESSON = "none";

export const WORD_TEXT_MAX_LENGTH = 200;
export const WORD_ALTERNATIVES_MAX_COUNT = 10;
export const WORD_DEFINITION_MAX_LENGTH = 2000;
export const WORD_EXAMPLES_MAX_COUNT = 20;
export const WORD_EXAMPLE_MAX_LENGTH = 500;

/** A word as the page shows it. */
export interface WordView {
  guid: string;
  english: string;
  czech: string;
  czechAlternatives: string[];
  pronunciation: string;
  definition: string;
  examples: string[];
  lessonGuid: string | null;
  categories: WordCategory[];
  partOfSpeech: PartOfSpeech;
}

/** What the create and edit form sends. */
export type WordInput = Omit<WordView, "guid">;
