import "server-only";

import type { Booking, BookingEmailStatus } from "@/lib/types";
import { fill } from "@/lib/i18n";
import { googleCalendarLink, lessonIcs } from "../calendar";
import { bookingPageLink } from "../links";
import type { Attachment, Block, EmailContent } from "../types";
import { greeted, lessonTime, textsFor } from "./common";

export type EmailedBooking = Pick<
  Booking,
  "guid" | "startsAt" | "name" | "email" | "locale"
>;

export interface BookingStatusInput {
  booking: EmailedBooking;
  status: BookingEmailStatus;
  meetingUrl: string | null;
}

/**
 * Tells the visitor the teacher confirmed, declined or cancelled their lesson, in the
 * language they booked in. A confirmation adds the call link (if one is saved; else the
 * text says it will follow), a Google Calendar link and an .ics file, the others the link
 * to the website's booking page.
 */
export function bookingStatus({
  booking,
  status,
  meetingUrl,
}: BookingStatusInput): EmailContent {
  const t = textsFor(booking.locale);
  const e = t.bookingStatus;
  const vars = lessonTime(booking.startsAt, booking.locale);
  const body =
    status === "confirmed" && meetingUrl
      ? e.confirmedBodyWithLink
      : e[`${status}Body`];
  return {
    to: booking.email,
    subject: fill(e[`${status}Subject`], vars),
    message: greeted(booking.locale, booking.name, fill(body, vars)),
    signature: t.common.veronikaSignature,
    ...(status === "confirmed"
      ? confirmationExtras(booking, meetingUrl)
      : { automatic: [{ url: bookingPageLink(booking.locale) }] }),
  };
}

function confirmationExtras(
  booking: EmailedBooking,
  meetingUrl: string | null,
): { automatic: Block[]; attachments: Attachment[] } {
  const e = textsFor(booking.locale).bookingStatus;
  const call = meetingUrl ? `${e.joinCall}: ${meetingUrl}` : null;
  const description = [e.eventDescription, ...(call ? [call] : [])].join("\n");
  const event = [e.eventTitle, description, meetingUrl] as const;
  return {
    automatic: [
      ...(call ? [call] : []),
      {
        label: e.addToCalendar,
        url: googleCalendarLink(booking.startsAt, ...event),
      },
      e.calendarHint,
    ],
    attachments: [
      {
        filename: "geekpower-lesson.ics",
        content: Buffer.from(lessonIcs(booking, ...event)),
        contentType: "text/calendar; charset=utf-8; method=PUBLISH",
      },
    ],
  };
}
