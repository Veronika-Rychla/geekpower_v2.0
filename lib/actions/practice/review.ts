"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { wordCards, words } from "@/lib/db/schema";
import { toIso, toIsoOrNull, nowIso } from "@/lib/dates";
import { requireUser } from "@/lib/guards";
import { getLessons } from "@/lib/lessons";
import { practiceWordScope } from "@/lib/practice";
import { cardKey, emptyCard, nextCard } from "@/lib/practice/scheduler";
import {
  PRACTICE_DIRECTIONS,
  type CardState,
  type PracticeDirection,
  type PracticeRating,
} from "@/lib/types";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { saveReviewStatement } from "./save-review";

const reviewSchema = z.object({
  wordGuid: guidSchema,
  direction: z.enum(PRACTICE_DIRECTIONS),
  rating: z.number().int().min(1).max(4),
  durationMs: z.number().int().min(0),
});

export interface ReviewInput {
  wordGuid: string;
  direction: PracticeDirection;
  rating: PracticeRating;
  durationMs: number;
}

/**
 * Saves an answer to a practice card: the scheduler runs here, never in the browser. Returns
 * the card's new state, or `{ stale: true }` when the card changed since it was shown (answered
 * in another tab) or the word can no longer be practised.
 */
export async function reviewWord(
  input: ReviewInput,
): Promise<{ card: CardState } | { stale: true }> {
  const user = await requireUser();
  const review = parseOrThrow(reviewSchema, input);

  const [openLessons, [row]] = await Promise.all([
    getLessons(user),
    db
      .select()
      .from(wordCards)
      .where(
        and(
          eq(wordCards.userGuid, user.guid),
          eq(wordCards.wordGuid, review.wordGuid),
          eq(wordCards.direction, review.direction),
        ),
      ),
  ]);
  const now = nowIso();
  const before: CardState = row
    ? { ...row, due: toIso(row.due), lastReview: toIsoOrNull(row.lastReview) }
    : emptyCard(now);
  const after = nextCard(
    cardKey(review.wordGuid, review.direction),
    row ? before : null,
    now,
    review.rating as PracticeRating,
  );

  const scope = practiceWordScope(
    user.organizationGuid,
    openLessons.map((lesson) => lesson.guid),
  );
  const saved = await saveReviewStatement({
    userGuid: user.guid,
    ...review,
    durationMs: Math.min(review.durationMs, 600_000),
    where: and(eq(words.guid, review.wordGuid), scope)!,
    before,
    after,
    now,
  });
  if (saved.length === 0) return { stale: true };

  revalidatePath("/students", "layout");
  return { card: after };
}
