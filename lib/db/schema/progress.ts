import { jsonb, primaryKey, text, uuid } from "drizzle-orm/pg-core";
import { timestamptz } from "./columns";
import { progress } from "./content";

/** A course unlocked for a student. */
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

/** A lesson unlocked for a student. */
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

/** A student's answer to a quiz (`interactionId`) in a section. */
export const interactions = progress.table(
  "interactions",
  {
    userGuid: uuid("user_guid").notNull(),
    sublessonGuid: uuid("sublesson_guid").notNull(),
    interactionId: text("interaction_id").notNull(),
    type: text().notNull(),
    response: jsonb().notNull(),
    completedAt: timestamptz("completed_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.userGuid, table.sublessonGuid, table.interactionId],
    }),
  ],
);
