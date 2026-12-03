import { boolean, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { locales } from "@/lib/i18n";
import { timestamptz } from "./columns";

export const roleEnum = pgEnum("RoleEnum", ["Admin", "User", "Teacher"]);
export const statusEnum = pgEnum("StatusEnum", ["Active", "Inactive"]);

/** At most one row has `isMain` (the GeekPower org, partial unique index). */
export const organizations = pgTable("organizations", {
  guid: uuid().defaultRandom().primaryKey(),
  name: text().notNull(),
  isMain: boolean("is_main").default(false).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  meetingUrl: text("meeting_url"),
});

export const users = pgTable("users", {
  guid: uuid().primaryKey(),
  email: text().notNull().unique(),
  role: roleEnum(),
  passwordHash: text("password_hash"),
  status: statusEnum(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  locale: text({ enum: locales }),
  organizationGuid: uuid("organization_guid").notNull(),
});

export const passwordResetTokens = pgTable("password_reset_tokens", {
  token: text().primaryKey(),
  userGuid: uuid("user_guid").notNull(),
  expiresAt: timestamptz("expires_at").notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
});
