import type { Locale } from "@/lib/i18n";
import type { BookingStatus } from "./booking-constants";
import type { EmailText } from "./email";
// Lesson bookings from the public website (main org only, db/2026-12-bookings.sql).

/** The statuses a teacher sets; each one emails the visitor. */
export type BookingEmailStatus = Extract<
  BookingStatus,
  "confirmed" | "declined" | "cancelled"
>;

/**
 * A standard email, with what the app adds between the message and the signature (in the
 * email's language).
 */
export type BookingEmailDraft = { text: EmailText } & (
  | {
      status: "confirmed";
      meeting: { label: string; url: string } | null;
      calendar: { linkLabel: string; hint: string };
    }
  /** `bookLink` is the website's booking page. */
  | { status: "declined" | "cancelled"; bookLink: string }
);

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
