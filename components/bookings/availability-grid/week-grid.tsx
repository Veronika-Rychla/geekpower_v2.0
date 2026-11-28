import { cn } from "@/lib/utils";
import { SlotCell } from "./slot-cell";
import type { GridDay } from "./types";
import type { Availability } from "./use-availability";
import type { Painter } from "./use-paint";

interface WeekGridProps {
  days: GridDay[];
  timeLabels: string[];
  today: string;
  selectedDay: string;
  availability: Availability;
  painter: Painter;
}

/** The time labels and one column of half hours per day. */
export function WeekGrid(props: WeekGridProps) {
  const { days, timeLabels, today, selectedDay, availability } = props;
  return (
    <div className="flex gap-1 select-none">
      <div className="flex flex-col gap-0.5 pt-0 sm:pt-7">
        {timeLabels.map((label) => (
          <div
            key={label}
            className="flex h-9 items-center pr-1 text-xs text-muted-foreground tabular-nums sm:h-6"
          >
            {label}
          </div>
        ))}
      </div>
      {days.map((day) => (
        <div
          key={day.date}
          className={cn(
            "min-w-0 flex-1 flex-col gap-0.5",
            day.date === selectedDay ? "flex" : "hidden sm:flex",
          )}
        >
          <div
            className={cn(
              "hidden h-6 items-center justify-center text-xs font-medium tabular-nums sm:flex",
              day.date === today && "text-primary",
            )}
          >
            {day.label}
          </div>
          {day.cells.map((cell, row) => (
            <SlotCell
              key={cell}
              cell={cell}
              row={row}
              label={`${day.label} ${timeLabels[row]}`}
              bookedBy={availability.booked.get(cell)}
              startsBooking={availability.bookingStarts.has(cell)}
              isOpen={availability.open.has(cell)}
              locked={availability.isLocked(cell)}
              painter={props.painter}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
