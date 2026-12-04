import type { PracticeCard } from "@/lib/types";

/** A card coming back this soon stays in the session (Anki's "learn ahead" limit). */
const LEARN_AHEAD_MS = 20 * 60_000;

export interface QueueState {
  current: PracticeCard | null;
  /** Cards not shown yet, in the server's order (due first, then new). */
  queue: PracticeCard[];
  /** Answered cards coming back within the session, soonest first. */
  learning: PracticeCard[];
  answered: number;
}

const dueMs = (item: PracticeCard) => Date.parse(item.card?.due ?? "");

export function startQueue(cards: PracticeCard[]): QueueState {
  return {
    current: cards[0] ?? null,
    queue: cards.slice(1),
    learning: [],
    answered: 0,
  };
}

/**
 * The state after the current card was answered (`updated`: it with its new schedule) or
 * skipped (null). A learning card that is due again comes first, then the next unseen card;
 * with none left, the soonest learning card is shown early.
 */
export function advance(
  state: QueueState,
  updated: PracticeCard | null,
  nowMs: number,
): QueueState {
  const learning =
    updated && dueMs(updated) <= nowMs + LEARN_AHEAD_MS
      ? [...state.learning, updated].sort((a, b) => dueMs(a) - dueMs(b))
      : state.learning;
  const answered = state.answered + (updated ? 1 : 0);

  if (learning.length > 0 && dueMs(learning[0]) <= nowMs) {
    return {
      ...state,
      answered,
      current: learning[0],
      learning: learning.slice(1),
    };
  }
  if (state.queue.length > 0) {
    return {
      answered,
      learning,
      current: state.queue[0],
      queue: state.queue.slice(1),
    };
  }
  return {
    ...state,
    answered,
    current: learning[0] ?? null,
    learning: learning.slice(1),
  };
}

/** Cards left in the session, the current one included. */
export function remaining(state: QueueState): number {
  return state.queue.length + state.learning.length + (state.current ? 1 : 0);
}
