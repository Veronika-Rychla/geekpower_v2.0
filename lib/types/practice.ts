import type { WordView } from "./words";

/** Which way a card asks: show the English term and recall the Czech, or the other way. */
export const PRACTICE_DIRECTIONS = ["en_cs", "cs_en"] as const;
export type PracticeDirection = (typeof PRACTICE_DIRECTIONS)[number];

/** New cards a user starts per Prague day (Anki's default). Due reviews have no limit. */
export const NEW_CARDS_PER_DAY = 20;

/** The answer buttons, as ts-fsrs grades: 1 Again, 2 Hard, 3 Good, 4 Easy. */
export const PRACTICE_RATINGS = [1, 2, 3, 4] as const;
export type PracticeRating = (typeof PRACTICE_RATINGS)[number];

/** A stored FSRS card (`progress.word_cards`), dates as ISO strings. */
export interface CardState {
  /** ts-fsrs State: 0 New, 1 Learning, 2 Review, 3 Relearning. */
  state: number;
  due: string;
  stability: number;
  difficulty: number;
  scheduledDays: number;
  learningSteps: number;
  reps: number;
  lapses: number;
  lastReview: string | null;
}

/** One card in a practice session. `card` is null for a word never answered in this direction. */
export interface PracticeCard {
  word: WordView;
  direction: PracticeDirection;
  card: CardState | null;
}

/** A user's practice at a glance: on /practice and on a student's page. */
export interface PracticeStats {
  /** Cards answered at least once. */
  started: number;
  /** Cards in the Review state: past the learning steps. */
  learned: number;
  dueNow: number;
  /** The earliest due date still in the future, or null. */
  nextDueAt: string | null;
  reviewsLast7Days: number;
  /** Share of answers to Review cards in the last 30 days that weren't "Again", or null with none. */
  retention30Days: number | null;
  lastPracticedAt: string | null;
}
