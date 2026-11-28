/**
 * Date helpers. After the DB layer, dates travel through the app as ISO 8601 strings
 * (serializable across the server/client boundary). Format and compare them only here.
 *
 * Formatting takes the UI locale (lib/i18n.ts) and pins the time zone, so server and
 * client render identical text (no hydration mismatch, no UTC times on the server).
 */

import { localeTags, type Locale } from "@/lib/i18n";

const TIME_ZONE = "Europe/Prague";

function makeFormatters(tag: string) {
  return {
    dateTime: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
    date: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      day: "numeric",
      month: "numeric",
      year: "numeric",
    }),
  };
}

const formatters: Record<Locale, ReturnType<typeof makeFormatters>> = {
  cs: makeFormatters(localeTags.cs),
  en: makeFormatters(localeTags.en),
};

const yearFormatter = new Intl.DateTimeFormat("en", {
  timeZone: TIME_ZONE,
  year: "numeric",
});

// --- Conversion (DB boundary) ---

/** Neon returns `timestamptz` columns as JS Dates; returns null for anything else (e.g. NULL). */
export function toIsoOrNull(value: unknown): string | null {
  return value instanceof Date ? value.toISOString() : null;
}

/** For NOT NULL `timestamptz` columns. Throws if the value isn't a Date. */
export function toIso(value: unknown): string {
  const iso = toIsoOrNull(value);
  if (iso === null) {
    throw new Error(`Expected a Date, got ${String(value)}`);
  }
  return iso;
}

// --- Formatting ---

/** e.g. "15. 11. 2026 14:30" in Czech, "15 Nov 2026, 14:30" in English; Prague time. */
export function formatDateTime(iso: string, locale: Locale): string {
  return formatters[locale].dateTime.format(new Date(iso));
}

/** Date only, e.g. "15. 11. 2026" or "15/11/2026". */
export function formatDate(iso: string, locale: Locale): string {
  return formatters[locale].date.format(new Date(iso));
}

/** Current year in Prague time. */
export function currentYear(): string {
  return yearFormatter.format(new Date());
}

// --- Comparison ---

/** Current moment as an ISO string. */
export function nowIso(): string {
  return new Date().toISOString();
}

/** True if `a` is strictly before `b`. */
export function isBefore(a: string, b: string): boolean {
  return Date.parse(a) < Date.parse(b);
}

/** True if `iso` is in the past. */
export function isPast(iso: string): boolean {
  return Date.parse(iso) < Date.now();
}

// --- Prague calendar math (booking calendar) ---
// A "date" here is a Prague calendar day as "YYYY-MM-DD"; instants stay ISO strings.

const pragueParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function partsAt(ms: number) {
  const p = Object.fromEntries(pragueParts.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { year: +p.year, month: +p.month, day: +p.day, hour: +p.hour, minute: +p.minute };
}

/** Prague's UTC offset at an instant, in ms (+1 h in winter, +2 h in summer). */
function pragueOffsetMs(ms: number): number {
  const p = partsAt(ms);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / 60000) * 60000;
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isDateString(value: unknown): value is string {
  return typeof value === "string" && DATE_PATTERN.test(value) && !Number.isNaN(Date.parse(value));
}

/** The Prague calendar day of an instant, e.g. "2026-12-01". */
export function pragueDate(iso: string): string {
  const p = partsAt(Date.parse(iso));
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** The instant of a Prague wall-clock time, e.g. ("2026-12-01", 13, 30) → "2026-12-01T12:30:00.000Z". */
export function pragueTimeToIso(date: string, hour: number, minute: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d, hour, minute);
  // Guess with the offset at the wall time read as UTC, then correct once (handles DST changes)
  const first = wall - pragueOffsetMs(wall);
  return new Date(wall - pragueOffsetMs(first)).toISOString();
}

/** Calendar arithmetic on a "YYYY-MM-DD" day. */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** The Monday of the week that contains `date`. */
export function weekStart(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(date, -weekday);
}

/** Today in Prague. */
export function todayInPrague(): string {
  return pragueDate(nowIso());
}

function makeCalendarFormatters(tag: string) {
  return {
    time: new Intl.DateTimeFormat(tag, { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
    // Calendar days are formatted at UTC noon of that day, so the zone can't shift them
    day: new Intl.DateTimeFormat(tag, { timeZone: "UTC", weekday: "short", day: "numeric", month: "numeric" }),
    longDate: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };
}

const calendarFormatters: Record<Locale, ReturnType<typeof makeCalendarFormatters>> = {
  cs: makeCalendarFormatters(localeTags.cs),
  en: makeCalendarFormatters(localeTags.en),
};

/** Prague clock time, e.g. "13:30". */
export function formatTime(iso: string, locale: Locale): string {
  return calendarFormatters[locale].time.format(new Date(iso));
}

/** A calendar day, e.g. "po 1. 12." or "Mon 01/12". */
export function formatDay(date: string, locale: Locale): string {
  return calendarFormatters[locale].day.format(new Date(`${date}T12:00:00Z`));
}

/** e.g. "pondělí 1. prosince 2026" or "Monday 1 December 2026" (Prague day of the instant). */
export function formatLongDate(iso: string, locale: Locale): string {
  return calendarFormatters[locale].longDate.format(new Date(iso));
}

/** "13:30–14:30" for a lesson starting at `iso` and lasting `minutes`. */
export function formatTimeRange(iso: string, minutes: number, locale: Locale): string {
  const end = new Date(Date.parse(iso) + minutes * 60000).toISOString();
  return `${formatTime(iso, locale)}–${formatTime(end, locale)}`;
}

/** Adds minutes to an instant. */
export function addMinutes(iso: string, minutes: number): string {
  return new Date(Date.parse(iso) + minutes * 60000).toISOString();
}
