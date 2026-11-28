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
