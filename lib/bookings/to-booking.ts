import "server-only";

import type { Booking, BookingStatus } from "@/lib/types";
import { toIso } from "@/lib/dates";
import type { Locale } from "@/lib/i18n";

export function toBooking(row: Record<string, unknown>): Booking {
  return {
    guid: row.guid as string,
    startsAt: toIso(row.starts_at),
    name: row.name as string,
    email: row.email as string,
    course: row.course as string,
    level: (row.level as string | null) ?? null,
    goals: (row.goals as string[] | null) ?? [],
    message: (row.message as string | null) || null,
    locale: row.locale as Locale,
    status: row.status as BookingStatus,
    createdAt: toIso(row.created_at),
  };
}
