import "server-only";

import { and, count, eq, max, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { wordCards, wordReviews, words } from "@/lib/db/schema";
import { toIsoOrNull } from "@/lib/dates";
import type { PracticeStats } from "@/lib/types";

const countWhere = (condition: ReturnType<typeof sql>) =>
  sql<number>`count(*) filter (where ${condition})`.mapWith(Number);

/** A user's practice at a glance, counting only the org's words. Check the user is in the org first. */
export async function getPracticeStats(
  userGuid: string,
  organizationGuid: string,
): Promise<PracticeStats> {
  const [[cards], [reviews]] = await Promise.all([
    db
      .select({
        started: count(),
        learned: countWhere(sql`${wordCards.state} = 2`),
        dueNow: countWhere(sql`${wordCards.due} <= now()`),
        nextDue: sql`min(${wordCards.due}) filter (where ${wordCards.due} > now())`,
      })
      .from(wordCards)
      .innerJoin(words, eq(words.guid, wordCards.wordGuid))
      .where(
        and(
          eq(wordCards.userGuid, userGuid),
          eq(words.organizationGuid, organizationGuid),
        ),
      ),
    db
      .select({
        last7Days: countWhere(
          sql`${wordReviews.reviewedAt} >= now() - interval '7 days'`,
        ),
        reviewed30Days: countWhere(
          sql`${wordReviews.state} = 2 AND ${wordReviews.reviewedAt} >= now() - interval '30 days'`,
        ),
        recalled30Days: countWhere(
          sql`${wordReviews.state} = 2 AND ${wordReviews.rating} > 1 AND ${wordReviews.reviewedAt} >= now() - interval '30 days'`,
        ),
        last: max(wordReviews.reviewedAt),
      })
      .from(wordReviews)
      .innerJoin(words, eq(words.guid, wordReviews.wordGuid))
      .where(
        and(
          eq(wordReviews.userGuid, userGuid),
          eq(words.organizationGuid, organizationGuid),
        ),
      ),
  ]);

  return {
    started: cards.started,
    learned: cards.learned,
    dueNow: cards.dueNow,
    nextDueAt: toIsoOrNull(cards.nextDue),
    reviewsLast7Days: reviews.last7Days,
    retention30Days:
      reviews.reviewed30Days > 0
        ? reviews.recalled30Days / reviews.reviewed30Days
        : null,
    lastPracticedAt: toIsoOrNull(reviews.last),
  };
}
