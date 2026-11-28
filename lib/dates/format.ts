import { TIME_ZONE } from "./time-zone";
import { type Locale, localeTags } from "@/lib/i18n";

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
