import { boolean, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { locales } from "@/lib/i18n";
import { timestamptz } from "./columns";

export const roleEnum = pgEnum("RoleEnum", ["Admin", "User", "Teacher"]);
export const statusEnum = pgEnum("StatusEnum", ["Active", "Inactive"]);

/**
 * A group of teachers sharing students and content; every user and every lesson, blog post,
 * announcement and contact message belongs to one. At most one has `isMain` (GeekPower,
 * partial UNIQUE INDEX): it owns the website's blog, the contact messages and the bookings.
 */
export const organizations = pgTable("organizations", {
  guid: uuid().defaultRandom().primaryKey(),
  name: text().notNull(),
  isMain: boolean("is_main").default(false).notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
  meetingUrl: text("meeting_url"),
});

/** `passwordHash` is null until the user sets one through their invite. */
export const users = pgTable("users", {
  guid: uuid().primaryKey(),
  email: text().notNull().unique(),
  role: roleEnum(),
  passwordHash: text("password_hash"),
  status: statusEnum(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  /** Null until the user picks a language. */
  locale: text({ enum: locales }),
  organizationGuid: uuid("organization_guid").notNull(),
});

/** One per user. Keeps only a SHA-256 of the emailed token (lib/actions/accounts/password-token.ts). */
export const passwordResetTokens = pgTable("password_reset_tokens", {
  token: text().primaryKey(),
  userGuid: uuid("user_guid").notNull(),
  expiresAt: timestamptz("expires_at").notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
});
