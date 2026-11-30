import "server-only";

import type { Booking } from "@/lib/types";
import { dictionaryFor } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import { WEBSITE_EMAIL } from "../addresses";
import { appLink } from "../links";
import type { EmailContent } from "../types";
import { lessonTime, localeOf } from "./common";

const label = (map: Record<string, string>, key: string) => map[key] ?? key;

/** A new booking request, for the inbox (veronika@) in its user's language. */
export async function bookingToInbox(
  booking: Booking,
): Promise<EmailContent | null> {
  if (!WEBSITE_EMAIL) return null;
  const locale = await localeOf(WEBSITE_EMAIL);
  const { emails: t, bookings: b } = dictionaryFor(locale);
  const f = t.common.fields;
  const { date, time } = lessonTime(booking.startsAt, locale);
  const when = `${date}, ${time}`;
  const rows: [string, string][] = [
    [f.when, when],
    [f.name, booking.name],
    [f.email, booking.email],
    [f.course, label(b.courses, booking.course)],
    [f.level, booking.level ? label(b.levels, booking.level) : "–"],
    [f.goals, booking.goals.map((g) => label(b.goals, g)).join(", ") || "–"],
    [f.language, booking.locale.toUpperCase()],
  ];
  return {
    to: WEBSITE_EMAIL,
    replyTo: booking.email,
    subject: fill(t.bookingToInbox.subject, { name: booking.name, when }),
    message: [
      rows.map(([key, value]) => `${key}: ${value}`).join("\n"),
      booking.message ?? "",
    ].join("\n\n"),
    automatic: [
      { label: t.bookingToInbox.openInApp, url: appLink("/bookings") },
    ],
  };
}
