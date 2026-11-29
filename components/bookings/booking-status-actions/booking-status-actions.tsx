import { BookingEmailDialog } from "@/components/bookings/booking-email-dialog";
import type { Booking } from "@/lib/types";

interface BookingStatusActionsProps {
  booking: Pick<Booking, "guid" | "name" | "email" | "locale" | "status">;
}

/** Confirm/Decline for a pending request, Cancel for a confirmed lesson. Each one emails the visitor. */
export function BookingStatusActions({ booking }: BookingStatusActionsProps) {
  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {booking.status === "pending" && (
        <>
          <BookingEmailDialog booking={booking} status="confirmed" />
          <BookingEmailDialog booking={booking} status="declined" />
        </>
      )}
      {booking.status === "confirmed" && (
        <BookingEmailDialog booking={booking} status="cancelled" />
      )}
    </div>
  );
}
