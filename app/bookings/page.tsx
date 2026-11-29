import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock } from "lucide-react";

import { BookingList } from "@/components/bookings/booking-list";
import { MeetingLink } from "@/components/bookings/meeting-link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getBookings, getMeetingUrl } from "@/lib/bookings";
import { isPast } from "@/lib/dates";
import { getDictionary } from "@/lib/dictionary";
import { canManageBookings, getCurrentUser } from "@/lib/guards";

export default async function BookingsPage() {
  const user = await getCurrentUser();
  if (!canManageBookings(user)) {
    notFound();
  }

  const [bookings, meetingUrl, dictionary] = await Promise.all([
    getBookings(user.organizationGuid),
    getMeetingUrl(user.organizationGuid),
    getDictionary(),
  ]);
  const t = dictionary.bookings;

  const upcoming = bookings.filter((b) => !isPast(b.startsAt));
  const pending = upcoming.filter((b) => b.status === "pending");
  const confirmed = upcoming.filter((b) => b.status === "confirmed");
  // Newest first: lessons that took place, and requests that were declined, cancelled or never answered
  const closed = bookings
    .filter((b) => !pending.includes(b) && !confirmed.includes(b))
    .toSorted((a, b) => b.startsAt.localeCompare(a.startsAt));

  const sections = [
    { title: t.pendingTitle, items: pending, empty: t.emptyPending },
    { title: t.upcomingTitle, items: confirmed, empty: t.emptyUpcoming },
    { title: t.pastTitle, items: closed, empty: t.emptyPast },
  ];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{t.title}</h1>
          <p className="text-sm text-muted-foreground">{t.intro}</p>
        </div>
        <Link href="/bookings/availability" className={buttonVariants()}>
          <CalendarClock className="size-4" />
          {t.freeSlots}
        </Link>
      </div>
      <Card className="bg-background">
        <CardContent>
          <MeetingLink url={meetingUrl} />
        </CardContent>
      </Card>
      {sections.map((section) => (
        <Card key={section.title}>
          <CardHeader>
            <CardTitle>
              {section.title}{" "}
              <span className="text-muted-foreground tabular-nums">
                ({section.items.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BookingList bookings={section.items} emptyText={section.empty} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
