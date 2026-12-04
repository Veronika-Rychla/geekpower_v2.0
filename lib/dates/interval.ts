import { type Locale, localeTags } from "@/lib/i18n";

const UNITS = [
  { unit: "minute", ms: 60_000 },
  { unit: "hour", ms: 3_600_000 },
  { unit: "day", ms: 86_400_000 },
  { unit: "month", ms: 30 * 86_400_000 },
  { unit: "year", ms: 365 * 86_400_000 },
] as const;

/** When the next unit up takes over: 60 min → hours, 24 h → days, 30 d → months, 12 mo → years. */
const LIMITS = [60, 24, 30, 12, Infinity];

/**
 * The time from `from` to `to` as a short duration in its largest fitting unit,
 * e.g. "10 min", "3 d", "2 mo" ("10 min", "3 d.", "2 m." in Czech). At least 1 minute.
 */
export function formatInterval(
  from: string,
  to: string,
  locale: Locale,
): string {
  const ms = Math.max(Date.parse(to) - Date.parse(from), 60_000);
  for (let i = 0; i < UNITS.length; i++) {
    const value = Math.round(ms / UNITS[i].ms);
    if (value < LIMITS[i]) {
      return new Intl.NumberFormat(localeTags[locale], {
        style: "unit",
        unit: UNITS[i].unit,
        unitDisplay: "short",
      }).format(value);
    }
  }
  return "";
}
