import "server-only";

import type { Booking } from "@/lib/types";
import type { BookingFormInput } from "./form";
import { sql } from "@/app/database";
import { PG_EXCLUSION_VIOLATION, pgErrorCode } from "@/lib/db";
import { BOOKING_MIN_NOTICE_HOURS } from "./constants";
import { toBooking } from "./to-booking";

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; error: "slot_taken" | "already_pending" };

/**
 * Stores a visitor's booking request for the main org, holding the slot. Fails with
 * "slot_taken" when the time isn't open (anymore), and "already_pending" when this email
 * already waits for an answer on an upcoming lesson (so one person can't hoard slots).
 *
 * One transaction. It first takes a lock on the email, so a second request from the same
 * address waits until this one commits. Each statement then reads afresh, so the check
 * sees the other request's booking and the INSERT can't slip past it. A constraint can't
 * do this: past requests stay "pending", and an index can't compare with now().
 */
export async function createBooking(
  input: BookingFormInput,
): Promise<CreateBookingResult> {
  try {
    const [, pending, inserted] = await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`booking:${input.email}`}, 0))`,
      sql`
        SELECT EXISTS (
          SELECT 1 FROM bookings b
          JOIN organizations o ON o.guid = b.organization_guid AND o.is_main
          WHERE b.email = ${input.email} AND b.status = 'pending' AND b.starts_at > now()
        ) AS taken
      `,
      sql`
        WITH main AS (SELECT guid FROM organizations WHERE is_main)
        INSERT INTO bookings (organization_guid, starts_at, ends_at, name, email, course, level, goals, message, locale)
        SELECT main.guid, ${input.startsAt}::timestamptz, ${input.startsAt}::timestamptz + interval '1 hour', ${input.name}, ${input.email}, ${input.course},
          ${input.level}, ${input.goals}::text[], ${input.message || null}, ${input.locale}
        FROM main
        WHERE NOT EXISTS (
            SELECT 1 FROM bookings b
            WHERE b.organization_guid = main.guid AND b.email = ${input.email}
              AND b.status = 'pending' AND b.starts_at > now()
          )
          AND ${input.startsAt}::timestamptz >= now() + make_interval(hours => ${BOOKING_MIN_NOTICE_HOURS})
          AND EXISTS (
            SELECT 1 FROM booking_availability a
            WHERE a.organization_guid = main.guid AND a.starts_at = ${input.startsAt}::timestamptz
          )
        RETURNING *
      `,
    ]);
    if (pending[0]?.taken) return { ok: false, error: "already_pending" };
    const [row] = inserted;
    return row
      ? { ok: true, booking: toBooking(row) }
      : { ok: false, error: "slot_taken" };
  } catch (error) {
    // exclusion_violation: an active booking overlaps this hour
    if (pgErrorCode(error) === PG_EXCLUSION_VIOLATION) {
      return { ok: false, error: "slot_taken" };
    }
    throw error;
  }
}
