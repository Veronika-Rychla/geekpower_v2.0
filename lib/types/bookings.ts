import type { Locale } from "@/lib/i18n";
import type { BookingStatus } from "./booking-constants";
// Lesson bookings from the public website (main org only, db/2026-12-bookings.sql).

/** The statuses a teacher sets; each one emails the visitor. */
export type BookingEmailStatus = Extract<
  BookingStatus,
  "confirmed" | "declined" | "cancelled"
>;

/** The plain-text parts of a booking email. */
export interface BookingEmailText {
  subject: string;
  message: string;
  signature: string;
  /**
   * False leaves out what the app adds itself: a confirmation's call link, calendar link
   * and .ics file, or the other emails' link to the booking page.
   */
  includeAutomaticPart?: boolean;
}

/**
 * A standard email, with what the app adds between the message and the signature (in the
 * email's language).
 */
export type BookingEmailDraft = { text: BookingEmailText } & (
  | {
      status: "confirmed";
      meeting: { label: string; url: string } | null;
      calendar: { linkLabel: string; hint: string };
    }
  /** `bookLink` is the website's booking page. */
  | { status: "declined" | "cancelled"; bookLink: string }
);

// public.booking_availability: PRIMARY KEY (organization_guid, starts_at)
export interface BookingAvailabilityCell {
  organization_guid: string; // FK organizations ON DELETE CASCADE
  starts_at: Date; // timestamptz, on the hour
  created_by: string | null; // FK users ON DELETE SET NULL
}

// public.bookings: EXCLUDE (bookings_no_overlap) overlapping [starts_at, ends_at) while pending/confirmed
export interface BookingRow {
  guid: string;
  organization_guid: string; // FK organizations ON DELETE RESTRICT
  starts_at: Date; // timestamptz
  ends_at: Date; // timestamptz, CHECK = starts_at + 1 hour (stored so the exclusion index can use it)
  name: string;
  email: string;
  course: string;
  level: string | null;
  goals: string[];
  message: string | null;
  locale: Locale; // the visitor's website language, for the status emails
  status: BookingStatus; // default 'pending'
  created_at: Date; // timestamptz
}

export interface Booking {
  guid: string;
  startsAt: string;
  name: string;
  email: string;
  course: string;
  level: string | null;
  goals: string[];
  message: string | null;
  locale: Locale;
  status: BookingStatus;
  createdAt: string;
}
