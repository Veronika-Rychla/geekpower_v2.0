"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type MouseEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Copy, Eraser } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";
import { setWeekAvailability } from "@/lib/actions";
import { addMinutes } from "@/lib/dates";
import { fill } from "@/lib/i18n";
import {
  AVAILABILITY_CELL_MINUTES,
  LESSON_MINUTES,
  type Booking,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface AvailabilityGridProps {
  /** Monday of the shown week, "YYYY-MM-DD". */
  week: string;
  isThisWeek: boolean;
  previousWeek: string;
  nextWeek: string;
  weekLabel: string;
  /** The 7 days, each with one ISO instant per grid row (same rows as `timeLabels`). */
  days: { date: string; label: string; cells: string[] }[];
  timeLabels: string[];
  today: string;
  now: string;
  open: string[];
  previousWeekOpen: string[];
  bookings: Pick<Booking, "guid" | "startsAt" | "name" | "status">[];
}

/**
 * The teacher's week of bookable half hours. Tap or click a cell to open/close it; with a
 * mouse, hold the button and move to set several. Cells under a booking stay open and locked,
 * past cells are locked. Changes are kept locally until Save.
 */
export function AvailabilityGrid(props: AvailabilityGridProps) {
  const { days, timeLabels, today, now, bookings } = props;
  const t = useDictionary().bookings.availability;
  const router = useRouter();
  const [open, setOpen] = useState(() => new Set(props.open));
  const [saved, setSaved] = useState(() => new Set(props.open));
  const [status, setStatus] = useState<"idle" | "saved" | "failed">("idle");
  const [isSaving, startSaving] = useTransition();
  const [selectedDay, setSelectedDay] = useState(
    () => days.find((d) => d.date >= today)?.date ?? days[0].date,
  );

  // Booked cells: every half hour a lesson covers
  const booked = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of bookings) {
      for (let m = 0; m < LESSON_MINUTES; m += AVAILABILITY_CELL_MINUTES) {
        map.set(addMinutes(b.startsAt, m), b.name);
      }
    }
    return map;
  }, [bookings]);
  const bookingStarts = useMemo(
    () => new Set(bookings.map((b) => b.startsAt)),
    [bookings],
  );

  const isLocked = (cell: string) => booked.has(cell) || cell < now;
  const dirty =
    open.size !== saved.size || [...open].some((c) => !saved.has(c));

  // Warn before closing the tab with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Mouse painting: the value the drag sets, or null when not dragging
  const paint = useRef<boolean | null>(null);
  const handledByPointer = useRef(false);
  useEffect(() => {
    const stop = () => (paint.current = null);
    window.addEventListener("pointerup", stop);
    return () => window.removeEventListener("pointerup", stop);
  }, []);

  function setCell(cell: string, value: boolean) {
    if (isLocked(cell)) return;
    setStatus("idle");
    setOpen((prev) => {
      if (prev.has(cell) === value) return prev;
      const next = new Set(prev);
      if (value) next.add(cell);
      else next.delete(cell);
      return next;
    });
  }

  function save() {
    startSaving(async () => {
      try {
        const cells = [...open].filter((c) => !booked.has(c));
        await setWeekAvailability(props.week, cells);
        setSaved(new Set(open));
        setStatus("saved");
        router.refresh();
      } catch {
        setStatus("failed");
      }
    });
  }

  function copyPrevious() {
    setStatus("idle");
    setOpen(
      (prev) =>
        new Set([
          ...prev,
          ...props.previousWeekOpen.filter((c) => !isLocked(c)),
        ]),
    );
  }

  function clearWeek() {
    setStatus("idle");
    setOpen((prev) => new Set([...prev].filter((c) => isLocked(c))));
  }

  const confirmLeave = (e: MouseEvent) => {
    if (dirty && !window.confirm(t.leaveWarning)) e.preventDefault();
  };

  const navLink = buttonVariants({ variant: "outline", size: "sm" });

  return (
    <div className="flex flex-col gap-4">
      {/* Week navigation */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`?week=${props.previousWeek}`}
          onClick={confirmLeave}
          className={navLink}
          aria-label={t.previousWeek}
        >
          <ChevronLeft className="size-4" />
        </Link>
        <span className="min-w-40 text-center font-medium tabular-nums">
          {props.weekLabel}
        </span>
        <Link
          href={`?week=${props.nextWeek}`}
          onClick={confirmLeave}
          className={navLink}
          aria-label={t.nextWeek}
        >
          <ChevronRight className="size-4" />
        </Link>
        {!props.isThisWeek && (
          <Link
            href="?"
            onClick={confirmLeave}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            {t.thisWeek}
          </Link>
        )}
        <span className="ml-auto text-xs text-muted-foreground">
          {t.pragueTime}
        </span>
      </div>

      {/* Tools */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={copyPrevious}
          disabled={props.previousWeekOpen.length === 0}
        >
          <Copy className="size-3.5" />
          {t.copyPrevious}
        </Button>
        <Button size="sm" variant="ghost" onClick={clearWeek}>
          <Eraser className="size-3.5" />
          {t.clear}
        </Button>
        <Legend t={t} />
      </div>

      {/* Day tabs (phones show one day at a time) */}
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
            onClick={() => setSelectedDay(day.date)}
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

      {/* Grid */}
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
            {day.cells.map((cell, row) => {
              const bookedBy = booked.get(cell);
              const isOpen = open.has(cell);
              const locked = isLocked(cell);
              const label = `${day.label} ${timeLabels[row]}`;
              return (
                <button
                  key={cell}
                  type="button"
                  aria-pressed={isOpen}
                  aria-label={
                    bookedBy
                      ? `${label}, ${fill(t.bookedBy, { name: bookedBy })}`
                      : label
                  }
                  title={
                    bookedBy ? fill(t.bookedBy, { name: bookedBy }) : undefined
                  }
                  disabled={locked && !bookedBy}
                  onPointerDown={(e) => {
                    if (e.pointerType !== "mouse" || e.button !== 0) return;
                    handledByPointer.current = true;
                    paint.current = !isOpen;
                    setCell(cell, !isOpen);
                  }}
                  onPointerEnter={() => {
                    if (paint.current !== null) setCell(cell, paint.current);
                  }}
                  onClick={() => {
                    if (handledByPointer.current) {
                      handledByPointer.current = false;
                      return;
                    }
                    setCell(cell, !isOpen);
                  }}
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
                  {bookedBy && bookingStarts.has(cell) ? bookedBy : null}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Save bar */}
      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border">
        <span
          role="status"
          className={cn(
            "text-sm",
            status === "failed" ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {status === "failed"
            ? t.saveFailed
            : dirty
              ? t.unsaved
              : status === "saved"
                ? t.saved
                : null}
        </span>
        <Button onClick={save} disabled={!dirty || isSaving}>
          {isSaving ? t.saving : t.save}
        </Button>
      </div>
    </div>
  );
}

function Legend({
  t,
}: {
  t: ReturnType<typeof useDictionary>["bookings"]["availability"];
}) {
  const items = [
    { label: t.legendOpen, className: "bg-primary/80" },
    { label: t.legendBooked, className: "bg-sky-500/25" },
    { label: t.legendClosed, className: "border border-border bg-background" },
  ];
  return (
    <ul className="ml-auto flex flex-wrap gap-3 text-xs text-muted-foreground">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span className={cn("size-3 rounded-sm", item.className)} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
