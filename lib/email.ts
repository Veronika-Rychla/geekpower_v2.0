import "server-only";

import { Resend } from "resend";

import { dictionaryFor } from "@/lib/dictionary";
import { fill, type Locale } from "@/lib/i18n";
import { addMinutes, formatLongDate, formatTimeRange } from "@/lib/dates";
import { LESSON_MINUTES, type Booking, type BookingStatus } from "@/lib/types";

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
function lessonIcs(booking: Pick<Booking, "guid" | "startsAt">, title: string, description: string): string {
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
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

function googleCalendarLink(startsAt: string, title: string, description: string): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${calendarStamp(startsAt)}/${calendarStamp(addMinutes(startsAt, LESSON_MINUTES))}`,
    details: description,
    ctz: "Europe/Prague",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export type BookingEmailStatus = Extract<BookingStatus, "confirmed" | "declined" | "cancelled">;

/**
 * Tells the visitor the teacher confirmed, declined or cancelled their lesson, in the
 * language they booked in. A confirmation carries a Google Calendar link and an .ics file.
 * Throws if Resend rejects it.
 */
export async function sendBookingStatusEmail(
  booking: Pick<Booking, "guid" | "startsAt" | "name" | "email" | "locale">,
  status: BookingEmailStatus,
): Promise<void> {
  const t = dictionaryFor(booking.locale);
  const e = t.bookingEmail;
  const vars = {
    date: formatLongDate(booking.startsAt, booking.locale),
    time: formatTimeRange(booking.startsAt, LESSON_MINUTES, booking.locale),
  };
  const bookLink = `${WEBSITE_URL}/${booking.locale}/book`;

  const subject = fill(e[`${status}Subject`], vars);
  const paragraphs = [fill(t.email.greeting, { name: booking.name }), fill(e[`${status}Body`], vars)];
  let htmlLink: string;
  let textLink: string;
  let attachments: { filename: string; content: Buffer; contentType: string }[] | undefined;

  if (status === "confirmed") {
    const gcal = googleCalendarLink(booking.startsAt, e.eventTitle, e.eventDescription);
    htmlLink = `<p><a href="${escapeHtml(gcal)}">${escapeHtml(e.addToCalendar)}</a></p>\n<p>${escapeHtml(e.calendarHint)}</p>`;
    textLink = `${e.addToCalendar}: ${gcal}\n\n${e.calendarHint}`;
    attachments = [
      {
        filename: "geekpower-lesson.ics",
        content: Buffer.from(lessonIcs(booking, e.eventTitle, e.eventDescription)),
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
    subject,
    html: [...paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`), htmlLink, `<p>${escapeHtml(e.signature)}</p>`].join("\n"),
    text: [...paragraphs, textLink, e.signature].join("\n\n"),
    attachments,
  });

  if (error) {
    throw new Error(`${error.name}: ${error.message}`);
  }
}
