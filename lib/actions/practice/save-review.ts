import "server-only";

import { sql, type SQL } from "drizzle-orm";
import { db } from "@/app/database";
import { wordCards, wordReviews, words } from "@/lib/db/schema";
import { field } from "@/lib/db/queries";
import type { CardState, PracticeDirection } from "@/lib/types";

interface SaveReview {
  userGuid: string;
  wordGuid: string;
  direction: PracticeDirection;
  rating: number;
  durationMs: number;
  /** Which word, limited to the ones this user may practise: no row, nothing saved. */
  where: SQL;
  before: CardState;
  after: CardState;
  now: string;
}

const uuid = (value: string) => sql`${value}::uuid`;
const stamp = (value: string | null) => sql`${value}::timestamptz`;
const int = (value: number) => sql`${value}::integer`;
const small = (value: number) => sql`${value}::smallint`;
const float = (value: number) => sql`${value}::double precision`;

/**
 * One statement: upserts the card and logs the answer. The upsert only overwrites the card
 * it was computed from (same `reps`), so an answer from another tab in between saves
 * nothing. Returns the logged answer's guid, or nothing.
 */
export async function saveReviewStatement(review: SaveReview) {
  const { before, after } = review;
  const upsert = db
    .insert(wordCards)
    .select(
      db
        .select({
          userGuid: field(uuid(review.userGuid), "user_guid"),
          wordGuid: words.guid,
          direction: field(review.direction, "direction"),
          state: field(small(after.state), "state"),
          due: field(stamp(after.due), "due"),
          stability: field(float(after.stability), "stability"),
          difficulty: field(float(after.difficulty), "difficulty"),
          scheduledDays: field(int(after.scheduledDays), "scheduled_days"),
          learningSteps: field(int(after.learningSteps), "learning_steps"),
          reps: field(int(after.reps), "reps"),
          lapses: field(int(after.lapses), "lapses"),
          lastReview: field(stamp(after.lastReview), "last_review"),
        })
        .from(words)
        .where(review.where),
    )
    .onConflictDoUpdate({
      target: [wordCards.userGuid, wordCards.wordGuid, wordCards.direction],
      set: {
        state: sql`excluded.state`,
        due: sql`excluded.due`,
        stability: sql`excluded.stability`,
        difficulty: sql`excluded.difficulty`,
        scheduledDays: sql`excluded.scheduled_days`,
        learningSteps: sql`excluded.learning_steps`,
        reps: sql`excluded.reps`,
        lapses: sql`excluded.lapses`,
        lastReview: sql`excluded.last_review`,
      },
      setWhere: sql`${wordCards.reps} = ${before.reps}`,
    })
    .returning({ wordGuid: wordCards.wordGuid });
  const saved = db.$with("saved").as(upsert);

  return db
    .with(saved)
    .insert(wordReviews)
    .select(
      db
        .select({
          guid: field(sql`gen_random_uuid()`, "guid"),
          userGuid: field(uuid(review.userGuid), "user_guid"),
          wordGuid: saved.wordGuid,
          direction: field(review.direction, "direction"),
          rating: field(small(review.rating), "rating"),
          state: field(small(before.state), "state"),
          due: field(stamp(before.due), "due"),
          stability: field(float(before.stability), "stability"),
          difficulty: field(float(before.difficulty), "difficulty"),
          scheduledDays: field(int(before.scheduledDays), "scheduled_days"),
          learningSteps: field(int(before.learningSteps), "learning_steps"),
          reviewedAt: field(stamp(review.now), "reviewed_at"),
          durationMs: field(int(review.durationMs), "duration_ms"),
        })
        .from(saved),
    )
    .returning({ guid: wordReviews.guid });
}
