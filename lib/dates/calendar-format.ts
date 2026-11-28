import { TIME_ZONE } from "./time-zone";
import { type Locale, localeTags } from "@/lib/i18n";

function makeCalendarFormatters(tag: string) {
  return {
    time: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }),
    // Calendar days are formatted at UTC noon of that day, so the zone can't shift them
    day: new Intl.DateTimeFormat(tag, {
      timeZone: "UTC",
      weekday: "short",
      day: "numeric",
      month: "numeric",
    }),
    longDate: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };
}

const calendarFormatters: Record<
  Locale,
  ReturnType<typeof makeCalendarFormatters>
> = {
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
export function formatTimeRange(
  iso: string,
  minutes: number,
  locale: Locale,
): string {
  const end = new Date(Date.parse(iso) + minutes * 60000).toISOString();
  return `${formatTime(iso, locale)}–${formatTime(end, locale)}`;
}
