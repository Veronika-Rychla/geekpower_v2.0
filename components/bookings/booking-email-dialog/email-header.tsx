import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import type { Booking, BookingEmailStatus } from "@/lib/types";

interface EmailHeaderProps {
  booking: Pick<Booking, "name" | "email" | "locale">;
  status: BookingEmailStatus;
}

/** What sending does, who gets the email and in which language. */
export function EmailHeader({ booking, status }: EmailHeaderProps) {
  const t = useDictionary().bookings.email;
  return (
    <DialogHeader className="pr-8">
      <DialogTitle>{fill(t[status].title, { name: booking.name })}</DialogTitle>
      <DialogDescription className="break-words">
        {fill(t.intro, { email: booking.email })} {t.writtenIn[booking.locale]}
        {status !== "confirmed" && ` ${t[status].note}`}
      </DialogDescription>
    </DialogHeader>
  );
}
