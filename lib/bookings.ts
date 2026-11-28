import "server-only";

import { z } from "zod";

import { sql } from "@/app/database";
import { toIso } from "@/lib/dates";
import { locales, type Locale } from "@/lib/i18n";
import {
  BOOKING_COURSES,
  BOOKING_GOALS,
  BOOKING_LEVELS,
  type Booking,
  type BookingStatus,
} from "@/lib/types";

/*
 * Lesson bookings from the public website. They all belong to the main org (GeekPower).
 * Availability is stored as 30-min cells; a lesson (60 min) can start at any open cell whose
 * next cell is also open, at least BOOKING_MIN_NOTICE_HOURS ahead and not overlapping an
 * active (pending/confirmed) booking. The `bookings` exclusion constraint guarantees the last
 * part even for two submissions at the same moment.
 */

export const BOOKING_MIN_NOTICE_HOURS = 24;
/** How far ahead the website offers slots. */
export const BOOKING_WINDOW_DAYS = 28;

export const bookingFormSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  course: z.enum(BOOKING_COURSES),
  level: z.enum(BOOKING_LEVELS).nullable().default(null),
  goals: z
    .array(z.enum(BOOKING_GOALS))
    .max(BOOKING_GOALS.length)
    .default([])
    .transform((goals) => [...new Set(goals)]),
  message: z.string().trim().max(5000).default(""),
  startsAt: z.iso.datetime({ offset: true }),
  locale: z.enum(locales).default("cs"),
});

export type BookingFormInput = z.infer<typeof bookingFormSchema>;

function toBooking(row: Record<string, unknown>): Booking {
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

/** Start times (ISO) a visitor can book now, soonest first. */
export async function getBookableSlots(): Promise<string[]> {
  const rows = await sql`
    SELECT a.starts_at
    FROM booking_availability a
    JOIN organizations o ON o.guid = a.organization_guid AND o.is_main
    WHERE a.starts_at >= now() + make_interval(hours => ${BOOKING_MIN_NOTICE_HOURS})
      AND a.starts_at < now() + make_interval(days => ${BOOKING_WINDOW_DAYS})
      AND EXISTS (
        SELECT 1 FROM booking_availability n
        WHERE n.organization_guid = a.organization_guid AND n.starts_at = a.starts_at + interval '30 minutes'
      )
      AND NOT EXISTS (
        SELECT 1 FROM bookings b
        WHERE b.organization_guid = a.organization_guid
          AND b.status IN ('pending', 'confirmed')
          AND tstzrange(b.starts_at, b.starts_at + interval '1 hour') && tstzrange(a.starts_at, a.starts_at + interval '1 hour')
      )
    ORDER BY a.starts_at
  `;
  return rows.map((row) => toIso(row.starts_at));
}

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

/** The org's permanent video-call link, sent in booking confirmations; null when none is saved. */
export async function getMeetingUrl(
  organizationGuid: string,
): Promise<string | null> {
  const [row] = await sql`
    SELECT meeting_url FROM organizations WHERE guid = ${organizationGuid}
  `;
  return (row?.meeting_url as string | null | undefined) ?? null;
}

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
