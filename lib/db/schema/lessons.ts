import { boolean, integer, text, uuid } from "drizzle-orm/pg-core";
import { timestamptz } from "./columns";
import { content } from "./content";

// Slugs are UNIQUE per parent, positions UNIQUE per parent (see lib/actions/ordering.ts).

export const courses = content.table("courses", {
  guid: uuid().defaultRandom().primaryKey(),
  organizationGuid: uuid("organization_guid").notNull(),
  slug: text().notNull(),
  title: text().notNull(),
  description: text().default("").notNull(),
  position: integer().notNull(),
  isDraft: boolean("is_draft").default(true).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
});

export const lessons = content.table("lessons", {
  guid: uuid().defaultRandom().primaryKey(),
  organizationGuid: uuid("organization_guid").notNull(),
  courseGuid: uuid("course_guid").notNull(),
  slug: text().notNull(),
  title: text().notNull(),
  position: integer().notNull(),
  isDraft: boolean("is_draft").default(true).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
});

/** A lesson's section ("sublesson" in the DB). Has no org: it's the lesson's. */
export const sublessons = content.table("sublessons", {
  guid: uuid().defaultRandom().primaryKey(),
  lessonGuid: uuid("lesson_guid").notNull(),
  slug: text().notNull(),
  title: text().notNull(),
  body: text().notNull(),
  position: integer().notNull(),
  isDraft: boolean("is_draft").default(true).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
  updatedBy: uuid("updated_by"),
});

export const sublessonVersions = content.table("sublesson_versions", {
  guid: uuid().defaultRandom().primaryKey(),
  sublessonGuid: uuid("sublesson_guid").notNull(),
  title: text().notNull(),
  body: text().notNull(),
  savedAt: timestamptz("saved_at").notNull(),
  savedBy: uuid("saved_by"),
});
