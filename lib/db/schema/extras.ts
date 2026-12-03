import { boolean, integer, text, uuid } from "drizzle-orm/pg-core";
import { timestamptz } from "./columns";
import { content } from "./content";

// Extras: topics outside any course, readable by everyone in their org; no progress is
// stored for them. Kept apart from lessons on purpose (AGENTS.md): never merge the tables.
// Slugs and positions are UNIQUE per parent, as for lessons.

export const extras = content.table("extras", {
  guid: uuid().defaultRandom().primaryKey(),
  /** FK organizations ON DELETE RESTRICT */
  organizationGuid: uuid("organization_guid").notNull(),
  slug: text().notNull(),
  title: text().notNull(),
  position: integer().notNull(),
  isDraft: boolean("is_draft").default(true).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
});

export const extraSections = content.table("extra_sections", {
  guid: uuid().defaultRandom().primaryKey(),
  /** FK extras ON DELETE CASCADE */
  extraGuid: uuid("extra_guid").notNull(),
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

/** The newest 10 earlier contents per section (lib/actions/extras/save-section.ts). */
export const extraSectionVersions = content.table("extra_section_versions", {
  guid: uuid().defaultRandom().primaryKey(),
  /** FK extra_sections ON DELETE CASCADE */
  sectionGuid: uuid("section_guid").notNull(),
  title: text().notNull(),
  body: text().notNull(),
  savedAt: timestamptz("saved_at").notNull(),
  /** FK users ON DELETE SET NULL */
  savedBy: uuid("saved_by"),
});
