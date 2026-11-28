import "server-only";

import { type Booking, LESSON_MINUTES } from "@/lib/types";
import { addMinutes } from "@/lib/dates";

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
export function lessonIcs(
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

export function googleCalendarLink(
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
