import {
  doublePrecision,
  integer,
  primaryKey,
  smallint,
  text,
  uuid,
} from "drizzle-orm/pg-core";
import { timestamptz } from "./columns";
import { progress } from "./content";

// Practice (spaced repetition of words, docs/practice.md). user_guid: FK users ON DELETE
// CASCADE; word_guid: FK words ON DELETE CASCADE. `direction` is "en_cs" or "cs_en", `state`
// a ts-fsrs State (0 New, 1 Learning, 2 Review, 3 Relearning).

/** A word's FSRS card for one user and direction, created on its first review. INDEX (user_guid, due). */
export const wordCards = progress.table(
  "word_cards",
  {
    userGuid: uuid("user_guid").notNull(),
    wordGuid: uuid("word_guid").notNull(),
    direction: text().notNull(),
    state: smallint().notNull(),
    due: timestamptz("due").notNull(),
    stability: doublePrecision().notNull(),
    difficulty: doublePrecision().notNull(),
    scheduledDays: integer("scheduled_days").notNull(),
    learningSteps: integer("learning_steps").notNull(),
    reps: integer().notNull(),
    lapses: integer().notNull(),
    lastReview: timestamptz("last_review"),
  },
  (table) => [
    primaryKey({
      columns: [table.userGuid, table.wordGuid, table.direction],
    }),
  ],
);

/** One answer: the rating and the card as it was before it. INDEX (user_guid, reviewed_at). */
export const wordReviews = progress.table("word_reviews", {
  guid: uuid().defaultRandom().primaryKey(),
  userGuid: uuid("user_guid").notNull(),
  wordGuid: uuid("word_guid").notNull(),
  direction: text().notNull(),
  /** 1 Again, 2 Hard, 3 Good, 4 Easy. */
  rating: smallint().notNull(),
  state: smallint().notNull(),
  due: timestamptz("due").notNull(),
  stability: doublePrecision().notNull(),
  difficulty: doublePrecision().notNull(),
  scheduledDays: integer("scheduled_days").notNull(),
  learningSteps: integer("learning_steps").notNull(),
  reviewedAt: timestamptz("reviewed_at").defaultNow().notNull(),
  /** Capped at 10 minutes. */
  durationMs: integer("duration_ms").notNull(),
});
