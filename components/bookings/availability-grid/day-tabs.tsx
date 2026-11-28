import { cn } from "@/lib/utils";
import type { GridDay } from "./types";

interface DayTabsProps {
  days: GridDay[];
  today: string;
  selectedDay: string;
  onSelect: (date: string) => void;
}

export function DayTabs({ days, today, selectedDay, onSelect }: DayTabsProps) {
  return (
    <div
      className="-mx-1 flex gap-1 overflow-x-auto px-1 sm:hidden"
      role="tablist"
    >
      {days.map((day) => (
        <button
          key={day.date}
          type="button"
          role="tab"
          aria-selected={day.date === selectedDay}
          onClick={() => onSelect(day.date)}
          className={cn(
            "shrink-0 rounded-md border border-border px-2.5 py-1.5 text-xs tabular-nums",
            day.date === selectedDay
              ? "border-primary bg-primary text-primary-foreground"
              : "text-muted-foreground",
            day.date < today && "opacity-50",
          )}
        >
          {day.label}
        </button>
      ))}
    </div>
  );
}
