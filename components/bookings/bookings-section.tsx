import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BookingList } from "@/components/bookings/booking-list";
import { MeetingLink } from "@/components/bookings/meeting-link";
import { DashboardSection } from "@/components/dashboard/dashboard-section";
import { getDictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import type { Booking } from "@/lib/types";

export interface BookingsSectionProps {
  pending: Booking[];
  meetingUrl: string | null;
}

/**
 * Dashboard card with the call link and the booking requests waiting for an answer (main org
 * teachers only).
 */
export async function BookingsSection({
  pending,
  meetingUrl,
}: BookingsSectionProps) {
  const t = (await getDictionary()).bookings;

  return (
    <DashboardSection
      title={
        <span className="flex items-center gap-2">
          {t.title}
          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 tabular-nums dark:text-amber-300">
            {fill(t.pendingCount, { count: pending.length })}
          </span>
        </span>
      }
      actions={
        <Link
          href="/bookings"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          {t.openAll}
        </Link>
      }
    >
      <div className="flex flex-col gap-4">
        <MeetingLink url={meetingUrl} />
        <Separator />
        <BookingList
          bookings={pending}
          emptyText={t.emptyPending}
          clamp
          className="-mr-2 max-h-112 overflow-y-auto pr-2"
        />
      </div>
    </DashboardSection>
  );
}
