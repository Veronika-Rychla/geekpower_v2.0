"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { useDictionary } from "@/components/i18n-provider";
import { buttonVariants } from "@/components/ui/button";
import { DayTabs } from "./day-tabs";
import { SaveBar } from "./save-bar";
import type { AvailabilityGridProps } from "./types";
import { useAvailability } from "./use-availability";
import { usePaint } from "./use-paint";
import { WeekGrid } from "./week-grid";
import { WeekNav } from "./week-nav";
import { WeekTools } from "./week-tools";

/**
 * The teacher's week of bookable hours. Tap or click a cell to open/close it; with a
 * mouse, hold the button and move to set several. Cells under a booking stay open and locked,
 * past cells are locked. Changes are kept locally until Save.
 */
export function AvailabilityGrid(props: AvailabilityGridProps) {
  const { days, today } = props;
  const t = useDictionary().bookings.availability;
  const [selectedDay, setSelectedDay] = useState(
    () => days.find((d) => d.date >= today)?.date ?? days[0].date,
  );
  const availability = useAvailability(props);
  const painter = usePaint(availability.setCell);

  const confirmLeave = (e: MouseEvent) => {
    if (availability.dirty && !window.confirm(t.leaveWarning)) {
      e.preventDefault();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* In here, not on the page, so it warns about unsaved changes too */}
      <Link
        href="/bookings"
        onClick={confirmLeave}
        className={buttonVariants({
          variant: "outline",
          size: "sm",
          className: "self-start",
        })}
      >
        <ArrowLeft className="size-4" />
        {t.back}
      </Link>
      {props.children}
      <WeekNav {...props} onNavigate={confirmLeave} />
      <WeekTools
        canCopy={props.previousWeekOpen.length > 0}
        onCopy={availability.copyPrevious}
        onClear={availability.clearWeek}
      />
      {/* Day tabs (phones show one day at a time) */}
      <DayTabs
        days={days}
        today={today}
        selectedDay={selectedDay}
        onSelect={setSelectedDay}
      />
      <WeekGrid
        days={days}
        timeLabels={props.timeLabels}
        today={today}
        selectedDay={selectedDay}
        availability={availability}
        painter={painter}
      />
      <SaveBar {...availability} />
    </div>
  );
}
