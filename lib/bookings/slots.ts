import "server-only";

import { and, asc, eq, gte, inArray, lt, notExists, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { bookingAvailability, bookings, organizations } from "@/lib/db/schema";
import { BOOKING_MIN_NOTICE_HOURS, BOOKING_WINDOW_DAYS } from "./constants";
import { toIso } from "@/lib/dates";

/** Start times (ISO) a visitor can book now, soonest first. */
export async function getBookableSlots(): Promise<string[]> {
  const cell = bookingAvailability;
  const rows = await db
    .select({ startsAt: cell.startsAt })
    .from(cell)
    .innerJoin(
      organizations,
      and(
        eq(organizations.guid, cell.organizationGuid),
        eq(organizations.isMain, true),
      ),
    )
    .where(
      and(
        gte(
          cell.startsAt,
          sql`now() + make_interval(hours => ${BOOKING_MIN_NOTICE_HOURS})`,
        ),
        lt(
          cell.startsAt,
          sql`now() + make_interval(days => ${BOOKING_WINDOW_DAYS})`,
        ),
        notExists(
          db
            .select()
            .from(bookings)
            .where(
              and(
                eq(bookings.organizationGuid, cell.organizationGuid),
                inArray(bookings.status, ["pending", "confirmed"]),
                sql`tstzrange(${bookings.startsAt}, ${bookings.startsAt} + interval '1 hour') && tstzrange(${cell.startsAt}, ${cell.startsAt} + interval '1 hour')`,
              ),
            ),
        ),
      ),
    )
    .orderBy(asc(cell.startsAt));
  return rows.map((row) => toIso(row.startsAt));
}
