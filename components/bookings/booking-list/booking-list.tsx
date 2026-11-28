"use client";

import { useDictionary } from "@/components/i18n-provider";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BookingRow } from "./booking-row";

interface BookingListProps {
  bookings: Booking[];
  emptyText: string;
  /** Clamps long messages with the full text in a tooltip (the dashboard); false shows them in full. */
  clamp?: boolean;
  className?: string;
}

export function BookingList({
  bookings,
  emptyText,
  clamp = false,
  className,
}: BookingListProps) {
  const t = useDictionary().bookings;

  if (bookings.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <ul
      className={cn("flex flex-col divide-y divide-foreground/10", className)}
    >
      {bookings.map((booking) => (
        <BookingRow key={booking.guid} booking={booking} t={t} clamp={clamp} />
      ))}
    </ul>
  );
}
