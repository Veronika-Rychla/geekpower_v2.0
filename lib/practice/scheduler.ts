// The FSRS scheduler (ts-fsrs), shared by the review action (which decides) and the browser
// (which only previews each button's interval). Dates cross as ISO strings.
import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  StrategyMode,
  type Card,
  type Grade,
  type State,
} from "ts-fsrs";
import type { CardState, PracticeRating } from "@/lib/types";

/** Aim for a 90% chance of remembering each word when it comes back; fuzz spreads out reviews. */
const PARAMS = generatorParameters({
  request_retention: 0.9,
  enable_fuzz: true,
});

/**
 * A scheduler whose fuzz is seeded by the card (`key`: word and direction) and its state,
 * not the clock (ts-fsrs's default), so the interval a button previews is the one saved.
 */
function schedulerFor(key: string, card: CardState | null) {
  const seed = `${key}_${card?.reps ?? 0}_${(card?.difficulty ?? 0) * (card?.stability ?? 0)}`;
  return fsrs(PARAMS).useStrategy(StrategyMode.SEED, () => seed);
}

function toFsrsCard(card: CardState | null, now: string): Card {
  if (!card) return createEmptyCard(now);
  return {
    due: new Date(card.due),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: 0, // deprecated: ts-fsrs computes it from last_review
    scheduled_days: card.scheduledDays,
    learning_steps: card.learningSteps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state as State,
    last_review: card.lastReview ? new Date(card.lastReview) : undefined,
  };
}

function fromFsrsCard(card: Card): CardState {
  return {
    state: card.state,
    due: card.due.toISOString(),
    stability: card.stability,
    difficulty: card.difficulty,
    scheduledDays: card.scheduled_days,
    learningSteps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    lastReview: card.last_review ? card.last_review.toISOString() : null,
  };
}

/** The card `key` after answering `rating` at `now` (null: never answered before). */
export function nextCard(
  key: string,
  card: CardState | null,
  now: string,
  rating: PracticeRating,
): CardState {
  return fromFsrsCard(
    schedulerFor(key, card).next(toFsrsCard(card, now), now, rating as Grade)
      .card,
  );
}

/** When the card would come back after each rating, for the buttons' labels. */
export function previewDues(
  key: string,
  card: CardState | null,
  now: string,
): Record<PracticeRating, string> {
  const preview = schedulerFor(key, card).repeat(toFsrsCard(card, now), now);
  return {
    1: preview[1].card.due.toISOString(),
    2: preview[2].card.due.toISOString(),
    3: preview[3].card.due.toISOString(),
    4: preview[4].card.due.toISOString(),
  };
}

/** The fuzz seed's name for a card: its word and direction. */
export const cardKey = (wordGuid: string, direction: string) =>
  `${wordGuid}:${direction}`;

/** The card as stored before any answer, for logging a first review. */
export function emptyCard(now: string): CardState {
  return fromFsrsCard(createEmptyCard(now));
}
