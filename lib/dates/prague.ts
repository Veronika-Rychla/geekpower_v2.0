import { TIME_ZONE } from "./time-zone";
import { nowIso } from "./compare";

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
  const p = Object.fromEntries(
    pragueParts.formatToParts(new Date(ms)).map((x) => [x.type, x.value]),
  );
  return {
    year: +p.year,
    month: +p.month,
    day: +p.day,
    hour: +p.hour,
    minute: +p.minute,
  };
}

/** Prague's UTC offset at an instant, in ms (+1 h in winter, +2 h in summer). */
function pragueOffsetMs(ms: number): number {
  const p = partsAt(ms);
  return (
    Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) -
    Math.floor(ms / 60000) * 60000
  );
}

/** The Prague calendar day of an instant, e.g. "2026-12-01". */
export function pragueDate(iso: string): string {
  const p = partsAt(Date.parse(iso));
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** The instant of a Prague wall-clock time, e.g. ("2026-12-01", 13, 30) → "2026-12-01T12:30:00.000Z". */
export function pragueTimeToIso(
  date: string,
  hour: number,
  minute: number,
): string {
  const [y, m, d] = date.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d, hour, minute);
  // Guess with the offset at the wall time read as UTC, then correct once (handles DST changes)
  const first = wall - pragueOffsetMs(wall);
  return new Date(wall - pragueOffsetMs(first)).toISOString();
}

/** Today in Prague. */
export function todayInPrague(): string {
  return pragueDate(nowIso());
}
