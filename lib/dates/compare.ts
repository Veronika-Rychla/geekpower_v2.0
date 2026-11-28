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
