import "server-only";

import type { Booking } from "@/lib/types";
import type { BookingFormInput } from "./form";
import { sql } from "@/app/database";
import { BOOKING_MIN_NOTICE_HOURS } from "./constants";
import { toBooking } from "./to-booking";

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; error: "slot_taken" | "already_pending" };

/**
 * Stores a visitor's booking request for the main org, holding the slot. Fails with
 * "slot_taken" when the time isn't open (anymore), and "already_pending" when this email
 * already waits for an answer on an upcoming lesson (so one person can't hoard slots).
 */
export async function createBooking(
  input: BookingFormInput,
): Promise<CreateBookingResult> {
  const [pending] = await sql`
    SELECT 1 FROM bookings b
    JOIN organizations o ON o.guid = b.organization_guid AND o.is_main
    WHERE b.email = ${input.email} AND b.status = 'pending' AND b.starts_at > now()
    LIMIT 1
  `;
  if (pending) {
    return { ok: false, error: "already_pending" };
  }

  try {
    const [row] = await sql`
      WITH main AS (SELECT guid FROM organizations WHERE is_main)
      INSERT INTO bookings (organization_guid, starts_at, ends_at, name, email, course, level, goals, message, locale)
      SELECT main.guid, ${input.startsAt}::timestamptz, ${input.startsAt}::timestamptz + interval '1 hour', ${input.name}, ${input.email}, ${input.course},
        ${input.level}, ${input.goals}::text[], ${input.message || null}, ${input.locale}
      FROM main
      WHERE ${input.startsAt}::timestamptz >= now() + make_interval(hours => ${BOOKING_MIN_NOTICE_HOURS})
        AND (
          SELECT count(*) FROM booking_availability a
          WHERE a.organization_guid = main.guid
            AND a.starts_at IN (${input.startsAt}::timestamptz, ${input.startsAt}::timestamptz + interval '30 minutes')
        ) = 2
      RETURNING *
    `;
    return row
      ? { ok: true, booking: toBooking(row) }
      : { ok: false, error: "slot_taken" };
  } catch (error) {
    // exclusion_violation: an active booking overlaps this hour
    if ((error as { code?: string }).code === "23P01") {
      return { ok: false, error: "slot_taken" };
    }
    throw error;
  }
}
