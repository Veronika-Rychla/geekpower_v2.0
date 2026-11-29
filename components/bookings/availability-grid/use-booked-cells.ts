import { useMemo } from "react";

import { addMinutes } from "@/lib/dates";
import { AVAILABILITY_CELL_MINUTES, LESSON_MINUTES } from "@/lib/types";
import type { GridBooking } from "./types";

export function useBookedCells(bookings: GridBooking[]) {
  // Booked cells: every cell a lesson covers
  const booked = useMemo(() => {
    const map = new Map<string, GridBooking>();
    for (const b of bookings) {
      for (let m = 0; m < LESSON_MINUTES; m += AVAILABILITY_CELL_MINUTES) {
        map.set(addMinutes(b.startsAt, m), b);
      }
    }
    return map;
  }, [bookings]);
  const bookingStarts = useMemo(
    () => new Set(bookings.map((b) => b.startsAt)),
    [bookings],
  );

  return { booked, bookingStarts };
}
