import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { BOOKING_BACKGROUNDS } from "./constants";
import type { GridBooking } from "./types";
import type { Painter } from "./use-paint";

interface SlotCellProps {
  /** The ISO instant the hour starts. */
  cell: string;
  label: string;
  /** The booking that covers this hour, if any. */
  booking: GridBooking | undefined;
  startsBooking: boolean;
  isOpen: boolean;
  locked: boolean;
  painter: Painter;
}

export function SlotCell(props: SlotCellProps) {
  const { cell, label, booking, isOpen, locked, painter } = props;
  const t = useDictionary().bookings.availability;
  const bookedBy = booking?.name;
  return (
    <button
      type="button"
      aria-pressed={isOpen}
      aria-label={
        bookedBy ? `${label}, ${fill(t.bookedBy, { name: bookedBy })}` : label
      }
      title={bookedBy ? fill(t.bookedBy, { name: bookedBy }) : undefined}
      disabled={locked && !bookedBy}
      onPointerDown={(e) => painter.down(e, cell, isOpen)}
      onPointerEnter={() => painter.enter(cell)}
      onClick={() => painter.click(cell, isOpen)}
      className={cn(
        "h-9 truncate rounded-sm border border-border px-1 text-left text-[11px] transition-colors",
        booking
          ? cn(
              "cursor-default border-transparent",
              booking.status === "confirmed"
                ? [
                    BOOKING_BACKGROUNDS.confirmed,
                    "text-emerald-900 dark:text-emerald-100",
                  ]
                : [
                    BOOKING_BACKGROUNDS.pending,
                    "text-sky-900 dark:text-sky-100",
                  ],
            )
          : isOpen
            ? "border-transparent bg-primary/80 text-primary-foreground hover:bg-primary"
            : "bg-background hover:bg-muted",
        locked && !bookedBy && "cursor-not-allowed opacity-40",
      )}
    >
      {bookedBy && props.startsBooking ? bookedBy : null}
    </button>
  );
}
