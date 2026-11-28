import { toIso } from "@/lib/dates";
import { defaultLocale, hasLocale } from "@/lib/i18n";

/** What the booking emails need from a `bookings` row. */
export function toEmailedBooking(row: Record<string, unknown>) {
  return {
    guid: row.guid as string,
    startsAt: toIso(row.starts_at),
    name: row.name as string,
    email: row.email as string,
    locale: hasLocale(row.locale) ? row.locale : defaultLocale,
  };
}
