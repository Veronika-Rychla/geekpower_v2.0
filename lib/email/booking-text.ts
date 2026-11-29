import "server-only";

import {
  type Booking,
  type BookingEmailStatus,
  type BookingEmailText,
  LESSON_MINUTES,
} from "@/lib/types";
import { dictionaryFor } from "@/lib/dictionary";
import { formatLongDate, formatTimeRange } from "@/lib/dates";
import { fill } from "@/lib/i18n";

export type EmailedBooking = Pick<
  Booking,
  "guid" | "startsAt" | "name" | "email" | "locale"
>;

/**
 * The standard wording of a status email, in the language the visitor booked in. Without a
 * call link, the confirmation says it will follow.
 */
export function bookingEmailText(
  booking: EmailedBooking,
  status: BookingEmailStatus,
  meetingUrl: string | null,
): BookingEmailText {
  const t = dictionaryFor(booking.locale);
  const e = t.bookingEmail;
  const vars = {
    date: formatLongDate(booking.startsAt, booking.locale),
    time: formatTimeRange(booking.startsAt, LESSON_MINUTES, booking.locale),
  };
  const body =
    status === "confirmed" && meetingUrl
      ? e.confirmedBodyWithLink
      : e[`${status}Body`];
  return {
    subject: fill(e[`${status}Subject`], vars),
    message: `${fill(t.email.greeting, { name: booking.name })}\n\n${fill(body, vars)}`,
    signature: e.signature,
  };
}
