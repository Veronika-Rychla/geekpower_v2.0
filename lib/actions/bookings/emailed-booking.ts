import type { bookings } from "@/lib/db/schema";
import { toIso } from "@/lib/dates";
import { defaultLocale, hasLocale } from "@/lib/i18n";

/** The columns of `bookings` the booking emails need. */
export type EmailedBookingRow = Pick<
  typeof bookings.$inferSelect,
  "guid" | "startsAt" | "name" | "email" | "locale"
>;

/** What the booking emails need from a `bookings` row. */
export function toEmailedBooking(row: EmailedBookingRow) {
  return {
    guid: row.guid,
    startsAt: toIso(row.startsAt),
    name: row.name,
    email: row.email,
    locale: hasLocale(row.locale) ? row.locale : defaultLocale,
  };
}
