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

export const WORD_TEXT_MAX_LENGTH = 200;
export const WORD_ALTERNATIVES_MAX_COUNT = 10;
export const WORD_DEFINITION_MAX_LENGTH = 2000;
export const WORD_EXAMPLES_MAX_COUNT = 20;
export const WORD_EXAMPLE_MAX_LENGTH = 500;

// content.words: the org's dictionary of IT terms (/dictionary).
// The values of categories and part_of_speech are checked by the server actions, not the DB, so the lists can grow in code.
// INDEX (organization_guid, lower(english))
export interface ContentWord {
  guid: string; // default gen_random_uuid()
  organization_guid: string; // FK organizations ON DELETE RESTRICT
  english: string; // 1–200 chars
  czech: string; // 1–200 chars; the main translation
  czech_alternatives: string[]; // other Czech translations, up to 10 of 1–200 chars; default '{}'
  pronunciation: string; // IPA transcript, up to 200 chars; default ''
  definition: string; // plain text, up to 2000 chars; default ''
  examples: string[]; // example sentences, up to 20 of up to 500 chars; default '{}'
  lesson_guid: string | null; // FK content.lessons ON DELETE SET NULL; null = dictionary only
  categories: WordCategory[]; // the fields of IT it belongs to, at least one
  part_of_speech: PartOfSpeech;
  created_at: Date; // timestamptz
  updated_at: Date | null; // timestamptz
  updated_by: string | null; // FK users ON DELETE SET NULL; who created or last edited it
}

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
