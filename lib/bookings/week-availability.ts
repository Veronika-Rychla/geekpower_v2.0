import "server-only";

import type { Booking, BookingStatus } from "@/lib/types";
import { sql } from "@/app/database";
import { toIso } from "@/lib/dates";

export interface WeekAvailability {
  /** Open cells in the week. */
  open: string[];
  /** The previous week's open cells moved to the same Prague weekday and time in this week. */
  previousWeekOpen: string[];
  /** Active bookings that start in the week (or run into it). */
  bookings: Pick<Booking, "guid" | "startsAt" | "name" | "status">[];
}

/** The availability grid's data for [from, to). Callers must check canManageBookings. */
export async function getWeekAvailability(
  organizationGuid: string,
  from: string,
  to: string,
): Promise<WeekAvailability> {
  const [open, previous, bookings] = await Promise.all([
    sql`
      SELECT starts_at FROM booking_availability
      WHERE organization_guid = ${organizationGuid} AND starts_at >= ${from}::timestamptz AND starts_at < ${to}::timestamptz
      ORDER BY starts_at
    `,
    // Shift by 7 calendar days in Prague time, so DST changes keep the wall-clock time
    sql`
      SELECT ((starts_at AT TIME ZONE 'Europe/Prague') + interval '7 days') AT TIME ZONE 'Europe/Prague' AS starts_at
      FROM booking_availability
      WHERE organization_guid = ${organizationGuid}
        AND starts_at >= ${from}::timestamptz - interval '7 days' AND starts_at < ${to}::timestamptz - interval '7 days'
      ORDER BY starts_at
    `,
    sql`
      SELECT guid, starts_at, name, status FROM bookings
      WHERE organization_guid = ${organizationGuid} AND status IN ('pending', 'confirmed')
        AND starts_at > ${from}::timestamptz - interval '1 hour' AND starts_at < ${to}::timestamptz
      ORDER BY starts_at
    `,
  ]);

  return {
    open: open.map((row) => toIso(row.starts_at)),
    previousWeekOpen: previous.map((row) => toIso(row.starts_at)),
    bookings: bookings.map((row) => ({
      guid: row.guid as string,
      startsAt: toIso(row.starts_at),
      name: row.name as string,
      status: row.status as BookingStatus,
    })),
  };
}
