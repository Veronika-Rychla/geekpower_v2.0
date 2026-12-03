import "server-only";

import { and, asc, eq, gt, sql } from "drizzle-orm";
import type { Booking } from "@/lib/types";
import { db } from "@/app/database";
import { bookings } from "@/lib/db/schema";
import { toBooking } from "./to-booking";

/** All of the org's bookings, soonest first. Callers must check canManageBookings. */
export async function getBookings(
  organizationGuid: string,
): Promise<Booking[]> {
  const rows = await db
    .select()
    .from(bookings)
    .where(eq(bookings.organizationGuid, organizationGuid))
    .orderBy(asc(bookings.startsAt));
  return rows.map(toBooking);
}

/** Pending requests for upcoming lessons, soonest first (the dashboard's list). */
export async function getPendingBookings(
  organizationGuid: string,
): Promise<Booking[]> {
  const rows = await db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.organizationGuid, organizationGuid),
        eq(bookings.status, "pending"),
        gt(bookings.startsAt, sql`now()`),
      ),
    )
    .orderBy(asc(bookings.startsAt));
  return rows.map(toBooking);
}
