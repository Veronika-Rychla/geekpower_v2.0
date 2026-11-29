import type { Dictionary } from "@/lib/dictionary";
import type { Booking } from "@/lib/types";

export interface AvailabilityGridProps {
  /** Monday of the shown week, "YYYY-MM-DD". */
  week: string;
  isThisWeek: boolean;
  previousWeek: string;
  nextWeek: string;
  weekLabel: string;
  /** The 7 days, each with one ISO instant per grid row. */
  days: GridDay[];
  /** The time at each row border: each row's start, then the last row's end. */
  timeLabels: string[];
  today: string;
  now: string;
  open: string[];
  previousWeekOpen: string[];
  bookings: Pick<Booking, "guid" | "startsAt" | "name" | "status">[];
}

export interface GridDay {
  date: string;
  label: string;
  cells: string[];
}

export type AvailabilityText = Dictionary["bookings"]["availability"];
