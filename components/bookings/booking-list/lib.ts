import { isPast } from "@/lib/dates";
import type { Booking } from "@/lib/types";
import type { STATUS_STYLES } from "./constants";

/** A pending request for a lesson that already started was never answered. */
export function displayStatus(booking: Booking): keyof typeof STATUS_STYLES {
  return booking.status === "pending" && isPast(booking.startsAt)
    ? "expired"
    : booking.status;
}

export function label<K extends string>(
  map: Record<K, string>,
  key: string,
): string {
  return (map as Record<string, string>)[key] ?? key;
}
