import { text, uuid } from "drizzle-orm/pg-core";
import { timestamptz } from "./columns";
import { content } from "./content";

/**
 * The org's dictionary of IT terms (/dictionary). The server actions check `categories`
 * (WORD_CATEGORIES, at least one) and `partOfSpeech` (PARTS_OF_SPEECH), not the DB, so the
 * lists can grow in code. INDEX (organization_guid, lower(english)).
 */
export const words = content.table("words", {
  guid: uuid().defaultRandom().primaryKey(),
  /** FK organizations ON DELETE RESTRICT */
  organizationGuid: uuid("organization_guid").notNull(),
  /** FK lessons ON DELETE SET NULL; null: in the dictionary only. */
  lessonGuid: uuid("lesson_guid"),
  english: text().notNull(),
  /** The main translation. */
  czech: text().notNull(),
  /** Other translations, up to 10. */
  czechAlternatives: text("czech_alternatives").array().default([]).notNull(),
  /** IPA transcript. */
  pronunciation: text().default("").notNull(),
  definition: text().default("").notNull(),
  /** Example sentences, up to 20. */
  examples: text().array().default([]).notNull(),
  partOfSpeech: text("part_of_speech").notNull(),
  categories: text().array().notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
  /** FK users ON DELETE SET NULL: who created or last edited it. */
  updatedBy: uuid("updated_by"),
});
