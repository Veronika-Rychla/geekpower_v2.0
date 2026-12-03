import "server-only";

import type { Booking } from "@/lib/types";
import type { bookings } from "@/lib/db/schema";
import { toIso } from "@/lib/dates";

export function toBooking(row: typeof bookings.$inferSelect): Booking {
  return {
    guid: row.guid,
    startsAt: toIso(row.startsAt),
    name: row.name,
    email: row.email,
    course: row.course,
    level: row.level ?? null,
    goals: row.goals ?? [],
    message: row.message || null,
    locale: row.locale,
    status: row.status,
    createdAt: toIso(row.createdAt),
  };
}
