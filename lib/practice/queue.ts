import "server-only";

import { and, asc, count, eq, gte, lte, sql, type SQL } from "drizzle-orm";
import { db } from "@/app/database";
import { wordCards, wordReviews, words } from "@/lib/db/schema";
import { toIso, toIsoOrNull } from "@/lib/dates";
import { NEW_CARDS_PER_DAY, type PracticeCard } from "@/lib/types";
import { toWordView, wordViewColumns } from "@/lib/words";
import { newCardsQuery } from "./new-cards";
import { PRAGUE_TODAY } from "./scope";

/** Learning cards due this soon are shown in today's session already (Anki's "learn ahead"). */
const LEARN_AHEAD = sql`now() + interval '20 minutes'`;
const MAX_DUE = 500;

/**
 * Today's session for a user: the due cards, oldest first, then up to the day's remaining
 * new cards. `scope` is `practiceWordScope(...)`, which keeps it to words the user may practise.
 */
export async function getPracticeQueue(
  userGuid: string,
  scope: SQL,
): Promise<PracticeCard[]> {
  const [due, [{ startedToday }], newCards] = await Promise.all([
    db
      .select({
        word: wordViewColumns,
        direction: wordCards.direction,
        state: wordCards.state,
        due: wordCards.due,
        stability: wordCards.stability,
        difficulty: wordCards.difficulty,
        scheduledDays: wordCards.scheduledDays,
        learningSteps: wordCards.learningSteps,
        reps: wordCards.reps,
        lapses: wordCards.lapses,
        lastReview: wordCards.lastReview,
      })
      .from(wordCards)
      .innerJoin(words, eq(words.guid, wordCards.wordGuid))
      .where(
        and(
          eq(wordCards.userGuid, userGuid),
          scope,
          lte(wordCards.due, LEARN_AHEAD),
        ),
      )
      .orderBy(asc(wordCards.due))
      .limit(MAX_DUE),
    db
      .select({ startedToday: count() })
      .from(wordReviews)
      .where(
        and(
          eq(wordReviews.userGuid, userGuid),
          eq(wordReviews.state, 0),
          gte(wordReviews.reviewedAt, PRAGUE_TODAY),
        ),
      ),
    newCardsQuery(userGuid, scope, NEW_CARDS_PER_DAY),
  ]);

  const dueCards: PracticeCard[] = due.map(({ word, direction, ...card }) => ({
    word: toWordView(word),
    direction: direction as PracticeCard["direction"],
    card: {
      ...card,
      due: toIso(card.due),
      lastReview: toIsoOrNull(card.lastReview),
    },
  }));
  const remaining = Math.max(NEW_CARDS_PER_DAY - startedToday, 0);
  return [...dueCards, ...newCards.slice(0, remaining)];
}
