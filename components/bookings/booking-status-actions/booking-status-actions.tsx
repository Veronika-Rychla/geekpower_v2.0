"use client";

import { useState, useTransition } from "react";

import { ConfirmBookingDialog } from "@/components/bookings/confirm-booking-dialog";
import { setBookingStatus } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import type { Booking } from "@/lib/types";
import { ConfirmDialog } from "./confirm-dialog";

interface BookingStatusActionsProps {
  booking: Pick<Booking, "guid" | "name" | "email" | "locale" | "status">;
}

/** Confirm/Decline for a pending request, Cancel for a confirmed lesson. Each one emails the visitor. */
export function BookingStatusActions({ booking }: BookingStatusActionsProps) {
  const t = useDictionary().bookings;
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(status: "declined" | "cancelled", done: () => void) {
    startTransition(async () => {
      const result = await setBookingStatus(booking.guid, status);
      setError(result.success ? null : result.error);
      done();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap justify-end gap-1.5">
        {booking.status === "pending" && (
          <>
            <ConfirmBookingDialog booking={booking} disabled={isPending} />
            <ConfirmDialog
              trigger={t.decline}
              title={fill(t.declineTitle, { name: booking.name })}
              body={fill(t.statusDialogBody, { name: booking.name })}
              disabled={isPending}
              onConfirm={(close) => run("declined", close)}
            />
          </>
        )}
        {booking.status === "confirmed" && (
          <ConfirmDialog
            trigger={t.cancel}
            title={fill(t.cancelTitle, { name: booking.name })}
            body={fill(t.statusDialogBody, { name: booking.name })}
            disabled={isPending}
            onConfirm={(close) => run("cancelled", close)}
          />
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
