/**
 * Date helpers. After the DB layer, dates travel through the app as ISO 8601 strings
 * (serializable across the server/client boundary). Format and compare them only here.
 *
 * Formatting takes the UI locale (lib/i18n.ts) and pins the time zone, so server and
 * client render identical text (no hydration mismatch, no UTC times on the server).
 *
 * In the calendar math (booking calendar), a "date" is a Prague calendar day as
 * "YYYY-MM-DD"; instants stay ISO strings.
 */

export { toIsoOrNull, toIso } from "./convert";
export { formatDateTime, formatDate, currentYear } from "./format";
export { nowIso, isBefore, isPast } from "./compare";
export { formatInterval } from "./interval";
export { pragueDate, pragueTimeToIso, todayInPrague } from "./prague";
export { isDateString, addDays, weekStart, addMinutes } from "./calendar";
export {
  formatTime,
  formatDay,
  formatLongDate,
  formatTimeRange,
} from "./calendar-format";
