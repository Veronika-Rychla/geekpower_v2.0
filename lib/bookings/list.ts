import "server-only";

import type { Booking } from "@/lib/types";
import { sql } from "@/app/database";
import { toBooking } from "./to-booking";

/** All of the org's bookings, soonest first. Callers must check canManageBookings. */
export async function getBookings(
  organizationGuid: string,
): Promise<Booking[]> {
  const rows = await sql`
    SELECT * FROM bookings
    WHERE organization_guid = ${organizationGuid}
    ORDER BY starts_at
  `;
  return rows.map(toBooking);
}

/** Pending requests for upcoming lessons, soonest first (the dashboard's list). */
export async function getPendingBookings(
  organizationGuid: string,
): Promise<Booking[]> {
  const rows = await sql`
    SELECT * FROM bookings
    WHERE organization_guid = ${organizationGuid} AND status = 'pending' AND starts_at > now()
    ORDER BY starts_at
  `;
  return rows.map(toBooking);
}
