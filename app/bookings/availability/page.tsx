import { notFound } from "next/navigation";

import { AvailabilityGrid } from "@/components/bookings/availability-grid";
import { getWeekAvailability } from "@/lib/bookings";
import {
  addDays,
  formatDay,
  isDateString,
  nowIso,
  pragueTimeToIso,
  todayInPrague,
  weekStart,
} from "@/lib/dates";
import { getDictionary, getLocale } from "@/lib/dictionary";
import { canManageBookings, getCurrentUser } from "@/lib/guards";
import { AVAILABILITY_END_HOUR, AVAILABILITY_FIRST_HOUR } from "@/lib/types";

/** /bookings/availability?week=YYYY-MM-DD (any day of the week; default this week). */
export default async function AvailabilityPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const user = await getCurrentUser();
  if (!canManageBookings(user)) {
    notFound();
  }

  const { week: weekParam } = await searchParams;
  const thisWeek = weekStart(todayInPrague());
  const week = isDateString(weekParam) ? weekStart(weekParam) : thisWeek;

  const hours = Array.from(
    { length: AVAILABILITY_END_HOUR - AVAILABILITY_FIRST_HOUR },
    (_, i) => AVAILABILITY_FIRST_HOUR + i,
  );

  const [locale, dictionary, availability] = await Promise.all([
    getLocale(),
    getDictionary(),
    getWeekAvailability(
      user.organizationGuid,
      pragueTimeToIso(week, 0, 0),
      pragueTimeToIso(addDays(week, 7), 0, 0),
    ),
  ]);

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(week, i);
    return {
      date,
      label: formatDay(date, locale),
      cells: hours.map((hour) => pragueTimeToIso(date, hour, 0)),
    };
  });
  const t = dictionary.bookings.availability;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <AvailabilityGrid
        // A new week starts from fresh state
        key={week}
        week={week}
        isThisWeek={week === thisWeek}
        previousWeek={addDays(week, -7)}
        nextWeek={addDays(week, 7)}
        weekLabel={`${days[0].label} – ${days[6].label}`}
        days={days}
        // One more than the rows: the last label closes the last cell
        timeLabels={[...hours, AVAILABILITY_END_HOUR].map(
          (hour) => `${String(hour).padStart(2, "0")}:00`,
        )}
        today={todayInPrague()}
        now={nowIso()}
        open={availability.open}
        previousWeekOpen={availability.previousWeekOpen}
        bookings={availability.bookings}
      >
        <div className="mb-2 flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{t.title}</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">{t.intro}</p>
        </div>
      </AvailabilityGrid>
    </div>
  );
}
