import "server-only";

import {
  type EmailedBooking,
  type BookingEmailStatus,
  bookingEmailText,
} from "./booking-text";
import type { BookingEmailText } from "@/lib/types";
import { dictionaryFor } from "@/lib/dictionary";
import { googleCalendarLink, lessonIcs } from "./calendar";
import { textToHtml, escapeHtml } from "./html";
import { resend, FROM_EMAIL } from "./client";

const WEBSITE_URL = (process.env.WEBSITE_URL ?? "https://geekpower.cz").replace(
  /\/+$/,
  "",
);

/**
 * Tells the visitor the teacher confirmed, declined or cancelled their lesson, in the
 * language they booked in, or with the teacher's own `text`. A confirmation always carries
 * the call link (if one is saved), a Google Calendar link and an .ics file. Throws if Resend
 * rejects it.
 */
export async function sendBookingStatusEmail(
  booking: EmailedBooking,
  status: BookingEmailStatus,
  {
    meetingUrl = null,
    text = bookingEmailText(booking, status, meetingUrl),
  }: { meetingUrl?: string | null; text?: BookingEmailText } = {},
): Promise<void> {
  const e = dictionaryFor(booking.locale).bookingEmail;
  const bookLink = `${WEBSITE_URL}/${booking.locale}/book`;
  // Browsers may send textarea newlines as CRLF
  const message = text.message.replace(/\r\n?/g, "\n");
  const signature = text.signature.replace(/\r\n?/g, "\n");

  let htmlLink: string;
  let textLink: string;
  let attachments:
    { filename: string; content: Buffer; contentType: string }[] | undefined;

  if (status === "confirmed") {
    const call = meetingUrl ? `${e.joinCall}: ${meetingUrl}` : null;
    const description = [e.eventDescription, ...(call ? [call] : [])].join(
      "\n",
    );
    const gcal = googleCalendarLink(
      booking.startsAt,
      e.eventTitle,
      description,
      meetingUrl,
    );
    htmlLink = [
      ...(call ? [textToHtml(call)] : []),
      `<p><a href="${escapeHtml(gcal)}">${escapeHtml(e.addToCalendar)}</a></p>`,
      `<p>${escapeHtml(e.calendarHint)}</p>`,
    ].join("\n");
    textLink = [
      ...(call ? [call] : []),
      `${e.addToCalendar}: ${gcal}`,
      e.calendarHint,
    ].join("\n\n");
    attachments = [
      {
        filename: "geekpower-lesson.ics",
        content: Buffer.from(
          lessonIcs(booking, e.eventTitle, description, meetingUrl),
        ),
        contentType: "text/calendar; charset=utf-8; method=PUBLISH",
      },
    ];
  } else {
    htmlLink = `<p><a href="${escapeHtml(bookLink)}">${escapeHtml(bookLink)}</a></p>`;
    textLink = bookLink;
  }

  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: booking.email,
    subject: text.subject,
    html: [
      textToHtml(message),
      htmlLink,
      ...(signature ? [textToHtml(signature)] : []),
    ].join("\n"),
    text: [message, textLink, ...(signature ? [signature] : [])].join("\n\n"),
    attachments,
  });

  if (error) {
    throw new Error(`${error.name}: ${error.message}`);
  }
}
