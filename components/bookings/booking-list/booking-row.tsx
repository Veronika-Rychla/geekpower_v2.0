import { BookingStatusActions } from "@/components/bookings/booking-status-actions";
import { useLocale } from "@/components/i18n-provider";
import type { Dictionary } from "@/lib/dictionary";
import { formatDateTime, formatLongDate, formatTimeRange } from "@/lib/dates";
import { fill } from "@/lib/i18n";
import { LESSON_MINUTES, type Booking } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BookingMessage } from "./booking-message";
import { STATUS_STYLES } from "./constants";
import { displayStatus, label } from "./lib";

type BookingsText = Dictionary["bookings"];

interface BookingRowProps {
  booking: Booking;
  t: BookingsText;
  clamp: boolean;
}

export function BookingRow({ booking, t, clamp }: BookingRowProps) {
  const locale = useLocale();
  const status = displayStatus(booking);
  const closed = status !== "pending" && status !== "confirmed";

  return (
    <li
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
              time: formatTimeRange(booking.startsAt, LESSON_MINUTES, locale),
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
          {status !== "expired" && <BookingStatusActions booking={booking} />}
        </div>
      </div>
      <BookingTags booking={booking} t={t} />
      {booking.message && (
        <BookingMessage message={booking.message} clamp={clamp} />
      )}
      <span className="text-xs text-muted-foreground">
        {fill(t.requested, {
          date: formatDateTime(booking.createdAt, locale),
        })}
      </span>
    </li>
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
