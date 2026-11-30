import "server-only";

import { type Booking, LESSON_MINUTES } from "@/lib/types";
import { dictionaryFor } from "@/lib/dictionary";
import { formatLongDate, formatTimeRange } from "@/lib/dates";
import { fill, type Locale } from "@/lib/i18n";
import { WEBSITE_EMAIL } from "../client";
import { appLink } from "../book-link";
import { accountSender } from "../senders";
import { localeOf, sendTextEmail } from "./send";

const when = (booking: Booking, locale: Locale) => ({
  date: formatLongDate(booking.startsAt, locale),
  time: formatTimeRange(booking.startsAt, LESSON_MINUTES, locale),
});

/**
 * A booking request from the website, both from info@: to the inbox (veronika@), Reply-To
 * the visitor, and a "the time is held, I'll confirm it" to the visitor, Reply-To the inbox,
 * in their language. Never throws.
 */
export async function sendBookingRequestEmails(
  booking: Booking,
): Promise<void> {
  await Promise.all([toInbox(booking), toVisitor(booking)]);
}

async function toInbox(booking: Booking) {
  if (!WEBSITE_EMAIL) return;
  const locale = await localeOf(WEBSITE_EMAIL);
  const { websiteEmail: t, bookings: b } = dictionaryFor(locale);
  const { date, time } = when(booking, locale);
  const label = (map: Record<string, string>, key: string) => map[key] ?? key;
  const rows: [string, string][] = [
    [t.when, `${date}, ${time}`],
    [t.name, booking.name],
    [t.email, booking.email],
    [t.course, label(b.courses, booking.course)],
    [t.level, booking.level ? label(b.levels, booking.level) : "–"],
    [t.goals, booking.goals.map((g) => label(b.goals, g)).join(", ") || "–"],
    [t.language, booking.locale.toUpperCase()],
  ];
  await sendTextEmail(
    accountSender(booking.email),
    WEBSITE_EMAIL,
    fill(t.bookingSubject, { name: booking.name, when: `${date}, ${time}` }),
    [
      rows.map(([key, value]) => `${key}: ${value}`).join("\n"),
      booking.message ?? "",
      `${t.openBookings}: ${appLink("/bookings")}`,
    ],
  );
}

async function toVisitor(booking: Booking) {
  const t = dictionaryFor(booking.locale);
  const e = t.websiteEmail;
  const vars = when(booking, booking.locale);
  await sendTextEmail(
    accountSender(WEBSITE_EMAIL ?? undefined),
    booking.email,
    fill(e.bookingReceivedSubject, vars),
    [
      fill(t.email.greeting, { name: booking.name }),
      fill(e.bookingReceivedBody, vars),
      e.bookingReceivedNext,
      t.bookingEmail.signature,
    ],
  );
}
