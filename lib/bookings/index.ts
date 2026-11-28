/*
 * Lesson bookings from the public website. They all belong to the main org (GeekPower).
 * Availability is stored as 30-min cells; a lesson (60 min) can start at any open cell whose
 * next cell is also open, at least BOOKING_MIN_NOTICE_HOURS ahead and not overlapping an
 * active (pending/confirmed) booking. The `bookings` exclusion constraint guarantees the last
 * part even for two submissions at the same moment.
 */

export { BOOKING_MIN_NOTICE_HOURS, BOOKING_WINDOW_DAYS } from "./constants";
export { bookingFormSchema, type BookingFormInput } from "./form";
export { getBookableSlots } from "./slots";
export { type CreateBookingResult, createBooking } from "./create";
export { getBookings, getPendingBookings } from "./list";
export { getMeetingUrl } from "./meeting-url";
export {
  type WeekAvailability,
  getWeekAvailability,
} from "./week-availability";
