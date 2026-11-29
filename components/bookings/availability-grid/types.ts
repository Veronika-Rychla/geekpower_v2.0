import type { ReactNode } from "react";

import type { Booking } from "@/lib/types";

export interface AvailabilityGridProps {
  /** The page heading, shown between the back button and the week. */
  children: ReactNode;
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
  bookings: GridBooking[];
}

/** A booking holding a time: pending or confirmed. */
export type GridBooking = Pick<
  Booking,
  "guid" | "startsAt" | "name" | "status"
>;

export interface GridDay {
  date: string;
  label: string;
  cells: string[];
}
