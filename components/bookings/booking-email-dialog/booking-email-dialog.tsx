"use client";

import { Button } from "@/components/ui/button";
import { DialogTrigger } from "@/components/ui/dialog";
import { EmailDialog, useEmailDialog } from "@/components/email-dialog";
import { useDictionary } from "@/components/i18n-provider";
import { getBookingEmailDraft, setBookingStatus } from "@/lib/actions";
import { fill } from "@/lib/i18n";
import type {
  Booking,
  BookingEmailDraft,
  BookingEmailStatus,
} from "@/lib/types";
import { AutomaticContent } from "./automatic-content";
import { DECISIONS } from "./constants";

interface BookingEmailDialogProps {
  booking: Pick<Booking, "guid" | "name" | "email" | "locale">;
  status: BookingEmailStatus;
}

/**
 * Confirms or declines a pending request, or cancels a confirmed lesson, after the teacher
 * has seen (and possibly rewritten) the email the visitor gets. Edits survive closing the
 * dialog, so a stray click doesn't lose them.
 */
export function BookingEmailDialog({
  booking,
  status,
}: BookingEmailDialogProps) {
  const t = useDictionary().bookings;
  const email = useEmailDialog<BookingEmailDraft>({
    load: () => getBookingEmailDraft(booking.guid, status),
    send: (text) => setBookingStatus(booking.guid, status, text),
    sendFailed: t.email[status].sendFailed,
  });
  const { draft } = email;
  const { label, Icon, triggerVariant, sendVariant } = DECISIONS[status];
  const note = status === "confirmed" ? "" : ` ${t.email[status].note}`;

  return (
    <EmailDialog
      email={email}
      trigger={
        <DialogTrigger render={<Button size="sm" variant={triggerVariant} />}>
          <Icon className="size-3.5" />
          {t[label]}
        </DialogTrigger>
      }
      title={fill(t.email[status].title, { name: booking.name })}
      description={`${fill(t.email.intro, { email: booking.email })} ${t.email.writtenIn[booking.locale]}${note}`}
      locale={booking.locale}
      messageNote={
        draft?.status === "confirmed" && !draft.meeting
          ? t.email.noMeetingUrl
          : undefined
      }
      automaticPart={
        draft && {
          label: t.email[status].automatic,
          content: <AutomaticContent draft={draft} />,
        }
      }
      labels={{
        cancel: t.keep,
        send: t.email[status].send,
        sending: t.email[status].sending,
      }}
      sendVariant={sendVariant}
    />
  );
}
