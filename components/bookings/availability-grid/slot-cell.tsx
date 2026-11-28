import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Painter } from "./use-paint";

interface SlotCellProps {
  /** The ISO instant the half hour starts. */
  cell: string;
  row: number;
  label: string;
  /** The visitor's name when a booking covers this half hour. */
  bookedBy: string | undefined;
  startsBooking: boolean;
  isOpen: boolean;
  locked: boolean;
  painter: Painter;
}

export function SlotCell(props: SlotCellProps) {
  const { cell, row, label, bookedBy, isOpen, locked, painter } = props;
  const t = useDictionary().bookings.availability;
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
        "h-9 truncate rounded-sm border px-1 text-left text-[11px] transition-colors sm:h-6",
        // Hour boundaries a bit stronger, so the half hours read as pairs
        row % 2 === 0 ? "border-border" : "border-border/50",
        bookedBy
          ? "cursor-default border-transparent bg-sky-500/25 text-sky-900 dark:text-sky-100"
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
