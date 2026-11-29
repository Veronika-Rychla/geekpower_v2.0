import "server-only";

import { type EmailedBooking, bookingEmailText } from "./booking-text";
import type { BookingEmailStatus, BookingEmailText } from "@/lib/types";
import { dictionaryFor } from "@/lib/dictionary";
import { googleCalendarLink, lessonIcs } from "./calendar";
import { textToHtml, escapeHtml } from "./html";
import { resend, FROM_EMAIL } from "./client";
import { bookingPageLink } from "./book-link";

/**
 * Tells the visitor the teacher confirmed, declined or cancelled their lesson, in the
 * language they booked in, or with the teacher's own `text`. Unless the teacher left it
 * out, a confirmation carries the call link (if one is saved), a Google Calendar link and
 * an .ics file, and the other emails the link to the booking page. Throws if Resend rejects
 * it.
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
  const bookLink = bookingPageLink(booking.locale);
  // Browsers may send textarea newlines as CRLF
  const message = text.message.replace(/\r\n?/g, "\n");
  const signature = text.signature.replace(/\r\n?/g, "\n");

  const withAutomaticPart = text.includeAutomaticPart !== false;
  // Stay empty when the teacher sends the email without the app's own part
  let htmlLink = "";
  let textLink = "";
  let attachments:
    { filename: string; content: Buffer; contentType: string }[] | undefined;

  if (withAutomaticPart && status === "confirmed") {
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
  } else if (withAutomaticPart) {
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
    text: [message, textLink, signature].filter(Boolean).join("\n\n"),
    attachments,
  });

  if (error) {
    throw new Error(`${error.name}: ${error.message}`);
  }
}
