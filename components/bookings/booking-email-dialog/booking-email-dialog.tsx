"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import type { Booking, BookingEmailStatus } from "@/lib/types";
import { DECISIONS } from "./constants";
import { DialogActions } from "./dialog-actions";
import { EmailFields } from "./email-fields";
import { EmailHeader } from "./email-header";
import { isSameText } from "./lib";
import { useBookingEmail } from "./use-booking-email";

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
  const email = useBookingEmail(booking.guid, status);
  const { draft, text, error, isLoading, isSending } = email;
  const { label, Icon, triggerVariant } = DECISIONS[status];

  const edited =
    draft !== null && text !== null && !isSameText(text, draft.text);
  const complete = !!text?.subject.trim() && !!text.message.trim();

  return (
    <Dialog open={email.open} onOpenChange={email.handleOpenChange}>
      <DialogTrigger render={<Button size="sm" variant={triggerVariant} />}>
        <Icon className="size-3.5" />
        {t[label]}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        <EmailHeader booking={booking} status={status} />

        {draft && text ? (
          <EmailFields
            draft={draft}
            text={text}
            setText={email.setText}
            disabled={isSending}
            locale={booking.locale}
          />
        ) : (
          isLoading && (
            <p role="status" className="text-muted-foreground">
              {t.email.loading}
            </p>
          )
        )}

        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}

        <DialogActions
          status={status}
          onReset={edited ? () => email.setText(draft.text) : null}
          isSending={isSending}
          sendDisabled={isSending || isLoading || !complete}
          onSend={() => text && email.send(text)}
        />
      </DialogContent>
    </Dialog>
  );
}
