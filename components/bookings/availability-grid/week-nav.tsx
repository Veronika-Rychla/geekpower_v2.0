import type { MouseEvent } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";
import type { AvailabilityGridProps } from "./types";

type WeekNavProps = Pick<
  AvailabilityGridProps,
  "isThisWeek" | "previousWeek" | "nextWeek" | "weekLabel"
> & {
  /** Lets the grid stop the navigation when there are unsaved changes. */
  onNavigate: (e: MouseEvent) => void;
};

export function WeekNav(props: WeekNavProps) {
  const t = useDictionary().bookings.availability;
  const navLink = buttonVariants({ variant: "outline", size: "sm" });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`?week=${props.previousWeek}`}
        onClick={props.onNavigate}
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
        onClick={props.onNavigate}
        className={navLink}
        aria-label={t.nextWeek}
      >
        <ChevronRight className="size-4" />
      </Link>
      {!props.isThisWeek && (
        <Link
          href="?"
          onClick={props.onNavigate}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          {t.thisWeek}
        </Link>
      )}
      <span className="ml-auto text-xs text-muted-foreground">
        {t.pragueTime}
      </span>
    </div>
  );
}
