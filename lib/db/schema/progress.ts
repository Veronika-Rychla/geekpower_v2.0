import { jsonb, primaryKey, text, uuid } from "drizzle-orm/pg-core";
import { timestamptz } from "./columns";
import { progress } from "./content";

// Every user_guid: FK users ON DELETE CASCADE; every content guid: FK to the content table
// ON DELETE CASCADE; unlocked_by: FK users ON DELETE SET NULL.
// These tables share names with content.*: alias one of them in a query that joins both,
// since Drizzle qualifies columns by table name only (see lib/lessons/student-counts.ts).

/** A course unlocked for a student; its lessons still need unlocking one by one. */
export const courseProgress = progress.table(
  "courses",
  {
    userGuid: uuid("user_guid").notNull(),
    courseGuid: uuid("course_guid").notNull(),
    unlockedBy: uuid("unlocked_by"),
    unlockedAt: timestamptz("unlocked_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userGuid, table.courseGuid] })],
);

/** A lesson unlocked for a student, visible only once its course is unlocked too. */
export const lessonProgress = progress.table(
  "lessons",
  {
    userGuid: uuid("user_guid").notNull(),
    lessonGuid: uuid("lesson_guid").notNull(),
    unlockedBy: uuid("unlocked_by"),
    unlockedAt: timestamptz("unlocked_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userGuid, table.lessonGuid] })],
);

/** A section a student finished. */
export const sublessonProgress = progress.table(
  "sublessons",
  {
    userGuid: uuid("user_guid").notNull(),
    sublessonGuid: uuid("sublesson_guid").notNull(),
    completedAt: timestamptz("completed_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userGuid, table.sublessonGuid] })],
);

/** A student's answer to a quiz (`interactionId` is the quiz id) in a section. */
export const interactions = progress.table(
  "interactions",
  {
    userGuid: uuid("user_guid").notNull(),
    sublessonGuid: uuid("sublesson_guid").notNull(),
    interactionId: text("interaction_id").notNull(),
    /** The quiz kind, e.g. "choice". */
    type: text().notNull(),
    /** e.g. a ChoiceQuizResponse (lib/quizzes/). */
    response: jsonb().notNull(),
    completedAt: timestamptz("completed_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.userGuid, table.sublessonGuid, table.interactionId],
    }),
  ],
);
