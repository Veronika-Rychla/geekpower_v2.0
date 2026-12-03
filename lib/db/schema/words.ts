import { text, uuid } from "drizzle-orm/pg-core";
import { timestamptz } from "./columns";
import { content } from "./content";

/** The dictionary. `categories` holds WORD_CATEGORIES, `partOfSpeech` a PARTS_OF_SPEECH. */
export const words = content.table("words", {
  guid: uuid().defaultRandom().primaryKey(),
  organizationGuid: uuid("organization_guid").notNull(),
  lessonGuid: uuid("lesson_guid"),
  english: text().notNull(),
  czech: text().notNull(),
  czechAlternatives: text("czech_alternatives").array().default([]).notNull(),
  pronunciation: text().default("").notNull(),
  definition: text().default("").notNull(),
  examples: text().array().default([]).notNull(),
  partOfSpeech: text("part_of_speech").notNull(),
  categories: text().array().notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
  updatedBy: uuid("updated_by"),
});
