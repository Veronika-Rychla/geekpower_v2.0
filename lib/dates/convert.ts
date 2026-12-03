/**
 * A `timestamptz` value from the database as ISO 8601, or null for anything else (e.g. NULL).
 * Drizzle's columns give a `Date`. Raw queries give Postgres text ("2026-12-03 10:00:00.123+00"):
 * Drizzle's Neon driver makes the Neon client skip parsing dates for every query.
 */
export function toIsoOrNull(value: unknown): string | null {
  if (value instanceof Date) return value.toISOString();
  if (typeof value !== "string") return null;
  const date = new Date(postgresToIso(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** For NOT NULL `timestamptz` values. Throws if the value isn't a timestamp. */
export function toIso(value: unknown): string {
  const iso = toIsoOrNull(value);
  if (iso === null) {
    throw new Error(`Expected a timestamp, got ${String(value)}`);
  }
  return iso;
}

/** "2026-12-03 10:00:00+00" → "2026-12-03T10:00:00+00:00", which every JS engine parses. */
function postgresToIso(value: string): string {
  return value.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00");
}
