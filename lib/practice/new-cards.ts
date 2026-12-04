import "server-only";

import { and, asc, eq, exists, notExists, sql, type SQL } from "drizzle-orm";
import { db } from "@/app/database";
import { wordCards, wordReviews, words } from "@/lib/db/schema";
import type { PracticeCard, PracticeDirection } from "@/lib/types";
import { toWordView, wordViewColumns } from "@/lib/words";
import { PRAGUE_TODAY } from "./scope";

/** The user's card for the outer word in `direction`. */
function cardOf(userGuid: string, direction: PracticeDirection) {
  return db
    .select({ one: sql`1` })
    .from(wordCards)
    .where(
      and(
        eq(wordCards.userGuid, userGuid),
        eq(wordCards.wordGuid, words.guid),
        eq(wordCards.direction, direction),
      ),
    );
}

/**
 * Up to `limit` cards never answered, in order: Czech → English for words already met in
 * English → Czech, then English → Czech for words never met. A word's second direction waits
 * until a day without an answer to the first (Anki's "bury siblings"), so "debug → ladit"
 * isn't followed by "ladit → debug" a minute later.
 */
export async function newCardsQuery(
  userGuid: string,
  scope: SQL,
  limit: number,
): Promise<PracticeCard[]> {
  const answeredToday = db
    .select({ one: sql`1` })
    .from(wordReviews)
    .where(
      and(
        eq(wordReviews.userGuid, userGuid),
        eq(wordReviews.wordGuid, words.guid),
        sql`${wordReviews.reviewedAt} >= ${PRAGUE_TODAY}`,
      ),
    );
  const select = (where: SQL | undefined) =>
    db
      .select(wordViewColumns)
      .from(words)
      .where(and(scope, where))
      .orderBy(asc(words.createdAt), asc(words.english))
      .limit(limit);

  const [second, first] = await Promise.all([
    select(
      and(
        exists(cardOf(userGuid, "en_cs")),
        notExists(cardOf(userGuid, "cs_en")),
        notExists(answeredToday),
      ),
    ),
    select(notExists(cardOf(userGuid, "en_cs"))),
  ]);
  const card =
    (direction: PracticeDirection) =>
    (row: (typeof first)[number]): PracticeCard => ({
      word: toWordView(row),
      direction,
      card: null,
    });
  return [...second.map(card("cs_en")), ...first.map(card("en_cs"))];
}
