import { z } from "zod";
import type { BookingEmailStatus, BookingStatus } from "@/lib/types";

/** Which status each teacher action moves a booking from. */
export const BOOKING_TRANSITIONS = {
  confirmed: ["pending"],
  declined: ["pending"],
  cancelled: ["confirmed"],
} satisfies Record<BookingEmailStatus, BookingStatus[]>;

export const bookingEmailStatusSchema = z.enum([
  "confirmed",
  "declined",
  "cancelled",
]);
