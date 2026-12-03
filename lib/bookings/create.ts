import "server-only";

import { and, eq, exists, gt, gte, notExists, sql } from "drizzle-orm";
import type { Booking } from "@/lib/types";
import type { BookingFormInput } from "./form";
import { db } from "@/app/database";
import { bookingAvailability, bookings, organizations } from "@/lib/db/schema";
import { PG_EXCLUSION_VIOLATION, pgErrorCode } from "@/lib/db";
import { BOOKING_MIN_NOTICE_HOURS } from "./constants";
import { toBooking } from "./to-booking";

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; error: "slot_taken" | "already_pending" };

/** A pending booking from `email` for an upcoming lesson in the main org (`organizations` is the main org). */
const upcomingPendingFrom = (email: string) =>
  db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.organizationGuid, organizations.guid),
        eq(bookings.email, email),
        eq(bookings.status, "pending"),
        gt(bookings.startsAt, sql`now()`),
      ),
    );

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
  const startsAt = sql<Date>`${input.startsAt}::timestamptz`;
  const mainOrg = eq(organizations.isMain, true);
  try {
    const [, pending, inserted] = await db.batch([
      db.execute(
        sql`SELECT pg_advisory_xact_lock(hashtextextended(${`booking:${input.email}`}, 0))`,
      ),
      db
        .select({ guid: organizations.guid })
        .from(organizations)
        .where(and(mainOrg, exists(upcomingPendingFrom(input.email)))),
      // INSERT … SELECT names every column, in the schema's order: the defaults are spelled out.
      db
        .insert(bookings)
        .select(
          db
            .select({
              guid: sql<string>`gen_random_uuid()`.as("guid"),
              organizationGuid: organizations.guid,
              startsAt: sql<Date>`${startsAt}`.as("starts_at"),
              endsAt: sql<Date>`${startsAt} + interval '1 hour'`.as("ends_at"),
              name: sql<string>`${input.name}`.as("name"),
              email: sql<string>`${input.email}`.as("email"),
              course: sql<string>`${input.course}`.as("course"),
              level: sql<string | null>`${input.level}`.as("level"),
              goals: sql<string[]>`${input.goals}::text[]`.as("goals"),
              message: sql<string | null>`${input.message || null}`.as(
                "message",
              ),
              locale: sql<string>`${input.locale}`.as("locale"),
              status: sql<string>`'pending'`.as("status"),
              createdAt: sql<Date>`now()`.as("created_at"),
            })
            .from(organizations)
            .where(
              and(
                mainOrg,
                notExists(upcomingPendingFrom(input.email)),
                gte(
                  startsAt,
                  sql`now() + make_interval(hours => ${BOOKING_MIN_NOTICE_HOURS})`,
                ),
                exists(
                  db
                    .select()
                    .from(bookingAvailability)
                    .where(
                      and(
                        eq(
                          bookingAvailability.organizationGuid,
                          organizations.guid,
                        ),
                        eq(bookingAvailability.startsAt, startsAt),
                      ),
                    ),
                ),
              ),
            ),
        )
        .returning(),
    ]);
    if (pending.length > 0) return { ok: false, error: "already_pending" };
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
