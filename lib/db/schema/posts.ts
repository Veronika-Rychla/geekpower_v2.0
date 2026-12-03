import {
  boolean,
  integer,
  pgTable,
  text,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { ANNOUNCEMENT_TYPES } from "@/lib/types/announcements";
import { timestamptz } from "./columns";

export const announcements = pgTable("announcements", {
  guid: uuid().defaultRandom().primaryKey(),
  organizationGuid: uuid("organization_guid").notNull(),
  title: text().notNull(),
  body: text().notNull(),
  type: text({ enum: ANNOUNCEMENT_TYPES }).default("Announcement").notNull(),
  authorGuid: uuid("author_guid").notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
});

/** The website's blog (main org). `type` holds BLOG_POST_TYPES. */
export const blogPosts = pgTable("blog_posts", {
  guid: uuid().defaultRandom().primaryKey(),
  organizationGuid: uuid("organization_guid").notNull(),
  title: text().notNull(),
  summary: text().notNull(),
  message: text().notNull(),
  type: text().array().default([]).notNull(),
  isDraft: boolean("is_draft").default(true).notNull(),
  readTime: integer("read_time").notNull(),
  authorGuid: uuid("author_guid").notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  updatedAt: timestamptz("updated_at"),
});

/** Messages from the website's contact form (main org). */
export const contactMessages = pgTable("contact_messages", {
  guid: uuid().defaultRandom().primaryKey(),
  organizationGuid: uuid("organization_guid").notNull(),
  name: varchar({ length: 200 }).notNull(),
  email: varchar({ length: 320 }).notNull(),
  message: text().notNull(),
  resolved: boolean().default(false).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
});
