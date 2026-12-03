import { pgTable, primaryKey, text, uuid } from "drizzle-orm/pg-core";
import { locales } from "@/lib/i18n";
import { BOOKING_STATUSES } from "@/lib/types/booking-constants";
import { timestamptz } from "./columns";

/** Open hours a visitor can book. CHECK: on the hour or half hour. */
export const bookingAvailability = pgTable(
  "booking_availability",
  {
    organizationGuid: uuid("organization_guid").notNull(),
    startsAt: timestamptz("starts_at").notNull(),
    createdBy: uuid("created_by"),
  },
  (table) => [
    primaryKey({ columns: [table.organizationGuid, table.startsAt] }),
  ],
);

/**
 * Lesson bookings from the website. Not in this schema, only in Neon: the exclusion
 * constraint `bookings_no_overlap` (no two pending/confirmed bookings of an org overlap,
 * error 23P01) and CHECK `ends_at = starts_at + 1 hour`.
 */
export const bookings = pgTable("bookings", {
  guid: uuid().defaultRandom().primaryKey(),
  organizationGuid: uuid("organization_guid").notNull(),
  startsAt: timestamptz("starts_at").notNull(),
  endsAt: timestamptz("ends_at").notNull(),
  name: text().notNull(),
  email: text().notNull(),
  course: text().notNull(),
  level: text(),
  goals: text().array().default([]).notNull(),
  message: text(),
  locale: text({ enum: locales }).default("cs").notNull(),
  status: text({ enum: BOOKING_STATUSES }).default("pending").notNull(),
  createdAt: timestamptz("created_at").defaultNow().notNull(),
});
