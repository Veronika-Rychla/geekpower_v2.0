import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { setWeekAvailability } from "@/lib/actions";
import type { AvailabilityGridProps } from "./types";
import { useBookedCells } from "./use-booked-cells";

/** Which cells are open, kept locally until saved. */
export function useAvailability(props: AvailabilityGridProps) {
  const { now, bookings } = props;
  const router = useRouter();
  const [open, setOpen] = useState(() => new Set(props.open));
  const [saved, setSaved] = useState(() => new Set(props.open));
  const [status, setStatus] = useState<"idle" | "saved" | "failed">("idle");
  const [isSaving, startSaving] = useTransition();
  const { booked, bookingStarts } = useBookedCells(bookings);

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

  return {
    open,
    booked,
    bookingStarts,
    isLocked,
    dirty,
    status,
    isSaving,
    setCell,
    save,
    copyPrevious,
    clearWeek,
  };
}

export type Availability = ReturnType<typeof useAvailability>;
