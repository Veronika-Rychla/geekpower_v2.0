import { boolean, integer, text, uuid } from "drizzle-orm/pg-core";
import { timestamptz } from "./columns";
import { content } from "./content";

// Kept apart from lessons on purpose (AGENTS.md): never merge them into the lesson tables.

export const extras = content.table("extras", {
  guid: uuid().defaultRandom().primaryKey(),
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
  extraGuid: uuid("extra_guid").notNull(),
  slug: text().notNull(),
  title: text().notNull(),
  body: text().notNull(),
  position: integer().notNull(),
  isDraft: boolean("is_draft").default(true).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
  updatedBy: uuid("updated_by"),
});

export const extraSectionVersions = content.table("extra_section_versions", {
  guid: uuid().defaultRandom().primaryKey(),
  sectionGuid: uuid("section_guid").notNull(),
  title: text().notNull(),
  body: text().notNull(),
  savedAt: timestamptz("saved_at").notNull(),
  savedBy: uuid("saved_by"),
});
