import "server-only";

import type { BookingEmailDraft, BookingEmailStatus } from "@/lib/types";
import { dictionaryFor } from "@/lib/dictionary";
import { bookingPageLink } from "./book-link";
import { bookingEmailText, type EmailedBooking } from "./booking-text";

/** The email as it would go out unedited, for the teacher to adjust. */
export function bookingEmailDraft(
  booking: EmailedBooking,
  status: BookingEmailStatus,
  meetingUrl: string | null,
): BookingEmailDraft {
  const text = bookingEmailText(booking, status, meetingUrl);
  if (status !== "confirmed") {
    return { status, text, bookLink: bookingPageLink(booking.locale) };
  }
  const e = dictionaryFor(booking.locale).bookingEmail;
  return {
    status,
    text,
    meeting: meetingUrl ? { label: e.joinCall, url: meetingUrl } : null,
    calendar: { linkLabel: e.addToCalendar, hint: e.calendarHint },
  };
}
