"use client";

import { BookingStatusActions } from "@/components/bookings/booking-status-actions";
import { ClampedText } from "@/components/clamped-text";
import { useDictionary, useLocale } from "@/components/i18n-provider";
import type { Dictionary } from "@/lib/dictionary";
import {
  formatDateTime,
  formatLongDate,
  formatTimeRange,
  isPast,
} from "@/lib/dates";
import { fill } from "@/lib/i18n";
import { LESSON_MINUTES, type Booking } from "@/lib/types";
import { cn } from "@/lib/utils";

type BookingsText = Dictionary["bookings"];

interface BookingListProps {
  bookings: Booking[];
  emptyText: string;
  /** Clamps long messages with the full text in a tooltip (the dashboard); false shows them in full. */
  clamp?: boolean;
  className?: string;
}

const STATUS_STYLES = {
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  confirmed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  declined: "bg-foreground/5 text-muted-foreground",
  cancelled: "bg-foreground/5 text-muted-foreground",
  expired: "bg-foreground/5 text-muted-foreground",
} as const;

/** A pending request for a lesson that already started was never answered. */
function displayStatus(booking: Booking): keyof typeof STATUS_STYLES {
  return booking.status === "pending" && isPast(booking.startsAt)
    ? "expired"
    : booking.status;
}

function label<K extends string>(map: Record<K, string>, key: string): string {
  return (map as Record<string, string>)[key] ?? key;
}

export function BookingList({
  bookings,
  emptyText,
  clamp = false,
  className,
}: BookingListProps) {
  const t = useDictionary().bookings;
  const locale = useLocale();

  if (bookings.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <ul
      className={cn("flex flex-col divide-y divide-foreground/10", className)}
    >
      {bookings.map((booking) => {
        const status = displayStatus(booking);
        const closed = status !== "pending" && status !== "confirmed";
        return (
          <li
            key={booking.guid}
            className={cn(
              "flex flex-col gap-2 py-3 first:pt-0 last:pb-0",
              closed && "opacity-60",
            )}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col items-start gap-0.5">
                <span className="font-medium tabular-nums">
                  {fill(t.lessonTime, {
                    date: formatLongDate(booking.startsAt, locale),
                    time: formatTimeRange(
                      booking.startsAt,
                      LESSON_MINUTES,
                      locale,
                    ),
                  })}
                </span>
                <span className="break-words">{booking.name}</span>
                <a
                  href={`mailto:${booking.email}`}
                  className="text-sm break-all text-muted-foreground underline-offset-4 hover:underline"
                >
                  {booking.email}
                </a>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-medium",
                    STATUS_STYLES[status],
                  )}
                >
                  {t.statuses[status]}
                </span>
                {status !== "expired" && (
                  <BookingStatusActions booking={booking} />
                )}
              </div>
            </div>
            <BookingTags booking={booking} t={t} />
            {booking.message &&
              (clamp ? (
                <ClampedText
                  text={booking.message}
                  render={
                    <p className="line-clamp-4 text-sm whitespace-pre-wrap break-words text-muted-foreground" />
                  }
                />
              ) : (
                <p className="text-sm whitespace-pre-wrap break-words text-muted-foreground">
                  {booking.message}
                </p>
              ))}
            <span className="text-xs text-muted-foreground">
              {fill(t.requested, {
                date: formatDateTime(booking.createdAt, locale),
              })}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function BookingTags({ booking, t }: { booking: Booking; t: BookingsText }) {
  const tags = [
    label(t.courses, booking.course),
    ...(booking.level ? [`${t.level}: ${label(t.levels, booking.level)}`] : []),
    ...booking.goals.map((goal) => label(t.goals, goal)),
  ];
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag}
          className="rounded-md border border-border px-1.5 py-0.5 text-xs text-muted-foreground"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
