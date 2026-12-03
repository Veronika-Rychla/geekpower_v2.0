import { boolean, integer, text, uuid } from "drizzle-orm/pg-core";
import { timestamptz } from "./columns";
import { content } from "./content";

// Slugs: CHECK ^[a-z0-9]+(-[a-z0-9]+)*$. Slugs and positions are UNIQUE per parent
// (lib/actions/reorder-statements.ts). Titles 1–200 chars. Drafts are hidden from students.

/** UNIQUE (organization_guid, slug), (organization_guid, position) and (guid, organization_guid). */
export const courses = content.table("courses", {
  guid: uuid().defaultRandom().primaryKey(),
  /** FK organizations ON DELETE RESTRICT */
  organizationGuid: uuid("organization_guid").notNull(),
  slug: text().notNull(),
  title: text().notNull(),
  /** Plain text, up to 500 chars. */
  description: text().default("").notNull(),
  position: integer().notNull(),
  /** A draft course hides its lessons from students. */
  isDraft: boolean("is_draft").default(true).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
});

/**
 * UNIQUE (organization_guid, slug), (course_guid, position). Sections, versions and progress
 * belong to the lesson's org through lesson_guid.
 */
export const lessons = content.table("lessons", {
  guid: uuid().defaultRandom().primaryKey(),
  /** FK organizations ON DELETE RESTRICT */
  organizationGuid: uuid("organization_guid").notNull(),
  /** FK (course_guid, organization_guid) courses ON DELETE RESTRICT: a course of the same org. */
  courseGuid: uuid("course_guid").notNull(),
  slug: text().notNull(),
  title: text().notNull(),
  /** Display order within the course. */
  position: integer().notNull(),
  isDraft: boolean("is_draft").default(true).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
});

/** A lesson's section ("sublesson" in the DB). UNIQUE (lesson_guid, slug), (lesson_guid, position). */
export const sublessons = content.table("sublessons", {
  guid: uuid().defaultRandom().primaryKey(),
  /** FK lessons ON DELETE CASCADE */
  lessonGuid: uuid("lesson_guid").notNull(),
  slug: text().notNull(),
  title: text().notNull(),
  /** MDX, see lib/mdx/lesson-mdx.ts. */
  body: text().notNull(),
  position: integer().notNull(),
  isDraft: boolean("is_draft").default(true).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
  /** FK users ON DELETE SET NULL: who saved (or created) the current content. */
  updatedBy: uuid("updated_by"),
});

/**
 * Earlier contents of a section, the newest 10 per section: saving a changed title or body
 * copies the row here first (lib/actions/lessons/save-sublesson.ts).
 */
export const sublessonVersions = content.table("sublesson_versions", {
  guid: uuid().defaultRandom().primaryKey(),
  /** FK sublessons ON DELETE CASCADE */
  sublessonGuid: uuid("sublesson_guid").notNull(),
  title: text().notNull(),
  body: text().notNull(),
  /** When this content was saved (the section's updated_at, or created_at). */
  savedAt: timestamptz("saved_at").notNull(),
  /** FK users ON DELETE SET NULL */
  savedBy: uuid("saved_by"),
});
