import "server-only";

import { Resend } from "resend";

import { dictionaryFor } from "@/lib/dictionary";
import { fill, type Locale } from "@/lib/i18n";
import { addMinutes, formatLongDate, formatTimeRange } from "@/lib/dates";
import {
  LESSON_MINUTES,
  type Booking,
  type BookingEmailDraft,
  type BookingEmailText,
  type BookingStatus,
} from "@/lib/types";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";
const APP_URL = process.env.APP_URL ?? "http://localhost:3000";

/** "invite": a teacher created the account; "reset": the user asked via "Forgot password?". */
export type SetPasswordEmailKind = "invite" | "reset";

export function setPasswordLink(token: string): string {
  return `${APP_URL}/set-password?token=${encodeURIComponent(token)}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Escapes plain text for HTML and turns web addresses (say, a call link) into links. */
function linkedHtml(value: string): string {
  // The capturing group puts the addresses at the odd indexes; closing punctuation stays outside
  return value
    .split(/(https?:\/\/[^\s<>"]*[^\s<>"'.,;:!?)\]}])/)
    .map((part, i) =>
      i % 2 ? `<a href="${escapeHtml(part)}">${escapeHtml(part)}</a>` : escapeHtml(part),
    )
    .join("");
}

/** Plain text as HTML: a blank line starts a new paragraph, a single newline breaks the line. */
function textToHtml(value: string): string {
  return value
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${linkedHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
}

/** Sends the set-password link in the recipient's language. Throws if Resend rejects it. */
export async function sendSetPasswordEmail(
  to: string,
  firstName: string,
  token: string,
  locale: Locale,
  kind: SetPasswordEmailKind,
): Promise<void> {
  const t = dictionaryFor(locale).email;
  const link = setPasswordLink(token);
  const subject =
    kind === "invite" ? t.setPasswordSubject : t.resetPasswordSubject;
  const paragraphs = [
    fill(t.greeting, { name: firstName }),
    kind === "invite" ? t.setPasswordBody : t.resetPasswordBody,
  ];
  const footer = [t.expires, ...(kind === "reset" ? [t.notRequested] : [])];

  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject,
    html: [
      ...paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`),
      `<p><a href="${escapeHtml(link)}">${escapeHtml(link)}</a></p>`,
      ...footer.map((p) => `<p>${escapeHtml(p)}</p>`),
    ].join("\n"),
    text: [...paragraphs, link, ...footer].join("\n\n"),
  });

  if (error) {
    throw new Error(`${error.name}: ${error.message}`);
  }
}

// --- Lesson booking status emails (to the website visitor) ---

const WEBSITE_URL = (process.env.WEBSITE_URL ?? "https://geekpower.cz").replace(/\/+$/, "");

/** "20261201T123000Z", the UTC form Google Calendar links and .ics files use. */
function calendarStamp(iso: string): string {
  return iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** Escapes text for an .ics property value (RFC 5545). */
function icsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/([,;])/g, "\\$1");
}

/** A one-event calendar file; Gmail shows it as an "Add to calendar" card, Outlook and Apple Mail too. */
function lessonIcs(
  booking: Pick<Booking, "guid" | "startsAt">,
  title: string,
  description: string,
  location: string | null,
): string {
  const start = calendarStamp(booking.startsAt);
  const end = calendarStamp(addMinutes(booking.startsAt, LESSON_MINUTES));
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GeekPower//Booking//EN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${booking.guid}@geekpower.cz`,
    `DTSTAMP:${calendarStamp(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${icsText(title)}`,
    `DESCRIPTION:${icsText(description)}`,
    ...(location ? [`LOCATION:${icsText(location)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

function googleCalendarLink(
  startsAt: string,
  title: string,
  description: string,
  location: string | null,
): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${calendarStamp(startsAt)}/${calendarStamp(addMinutes(startsAt, LESSON_MINUTES))}`,
    details: description,
    ctz: "Europe/Prague",
    ...(location ? { location } : {}),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export type BookingEmailStatus = Extract<BookingStatus, "confirmed" | "declined" | "cancelled">;

type EmailedBooking = Pick<Booking, "guid" | "startsAt" | "name" | "email" | "locale">;

/**
 * The standard wording of a status email, in the language the visitor booked in. Without a
 * call link, the confirmation says it will follow.
 */
function bookingEmailText(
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
    status === "confirmed" && meetingUrl ? e.confirmedBodyWithLink : e[`${status}Body`];
  return {
    subject: fill(e[`${status}Subject`], vars),
    message: `${fill(t.email.greeting, { name: booking.name })}\n\n${fill(body, vars)}`,
    signature: e.signature,
  };
}

/** The confirmation as it would go out unedited, for the teacher to adjust. */
export function bookingConfirmationDraft(
  booking: EmailedBooking,
  meetingUrl: string | null,
): BookingEmailDraft {
  const e = dictionaryFor(booking.locale).bookingEmail;
  return {
    text: bookingEmailText(booking, "confirmed", meetingUrl),
    meeting: meetingUrl ? { label: e.joinCall, url: meetingUrl } : null,
    calendar: { linkLabel: e.addToCalendar, hint: e.calendarHint },
  };
}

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
  let attachments: { filename: string; content: Buffer; contentType: string }[] | undefined;

  if (status === "confirmed") {
    const call = meetingUrl ? `${e.joinCall}: ${meetingUrl}` : null;
    const description = [e.eventDescription, ...(call ? [call] : [])].join("\n");
    const gcal = googleCalendarLink(booking.startsAt, e.eventTitle, description, meetingUrl);
    htmlLink = [
      ...(call ? [textToHtml(call)] : []),
      `<p><a href="${escapeHtml(gcal)}">${escapeHtml(e.addToCalendar)}</a></p>`,
      `<p>${escapeHtml(e.calendarHint)}</p>`,
    ].join("\n");
    textLink = [...(call ? [call] : []), `${e.addToCalendar}: ${gcal}`, e.calendarHint].join("\n\n");
    attachments = [
      {
        filename: "geekpower-lesson.ics",
        content: Buffer.from(lessonIcs(booking, e.eventTitle, description, meetingUrl)),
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
    html: [textToHtml(message), htmlLink, ...(signature ? [textToHtml(signature)] : [])].join("\n"),
    text: [message, textLink, ...(signature ? [signature] : [])].join("\n\n"),
    attachments,
  });

  if (error) {
    throw new Error(`${error.name}: ${error.message}`);
  }
}
