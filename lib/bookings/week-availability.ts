import "server-only";

import { and, asc, eq, gt, gte, inArray, lt, sql } from "drizzle-orm";
import type { Booking } from "@/lib/types";
import { db } from "@/app/database";
import { bookingAvailability, bookings } from "@/lib/db/schema";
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
  const cell = bookingAvailability;
  const start = sql`${from}::timestamptz`;
  const end = sql`${to}::timestamptz`;
  const inOrg = eq(cell.organizationGuid, organizationGuid);
  const [open, previous, active] = await Promise.all([
    db
      .select({ startsAt: cell.startsAt })
      .from(cell)
      .where(and(inOrg, gte(cell.startsAt, start), lt(cell.startsAt, end)))
      .orderBy(asc(cell.startsAt)),
    // Shift by 7 calendar days in Prague time, so DST changes keep the wall-clock time
    db
      .select({
        startsAt:
          sql`((${cell.startsAt} AT TIME ZONE 'Europe/Prague') + interval '7 days') AT TIME ZONE 'Europe/Prague'`.mapWith(
            cell.startsAt,
          ),
      })
      .from(cell)
      .where(
        and(
          inOrg,
          gte(cell.startsAt, sql`${start} - interval '7 days'`),
          lt(cell.startsAt, sql`${end} - interval '7 days'`),
        ),
      )
      .orderBy(asc(cell.startsAt)),
    db
      .select({
        guid: bookings.guid,
        startsAt: bookings.startsAt,
        name: bookings.name,
        status: bookings.status,
      })
      .from(bookings)
      .where(
        and(
          eq(bookings.organizationGuid, organizationGuid),
          inArray(bookings.status, ["pending", "confirmed"]),
          gt(bookings.startsAt, sql`${start} - interval '1 hour'`),
          lt(bookings.startsAt, end),
        ),
      )
      .orderBy(asc(bookings.startsAt)),
  ]);

  return {
    open: open.map((row) => toIso(row.startsAt)),
    previousWeekOpen: previous.map((row) => toIso(row.startsAt)),
    bookings: active.map((row) => ({ ...row, startsAt: toIso(row.startsAt) })),
  };
}
