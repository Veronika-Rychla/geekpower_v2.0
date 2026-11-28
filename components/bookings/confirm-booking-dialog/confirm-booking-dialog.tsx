"use client";

import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import type { Booking } from "@/lib/types";
import { DialogActions } from "./dialog-actions";
import { EmailFields } from "./email-fields";
import { isSameText } from "./lib";
import { useConfirmationEmail } from "./use-confirmation-email";

interface ConfirmBookingDialogProps {
  booking: Pick<Booking, "guid" | "name" | "email" | "locale">;
  disabled: boolean;
}

/**
 * Confirms a pending request after the teacher has seen (and possibly rewritten) the email
 * the visitor gets. Edits survive closing the dialog, so a stray click doesn't lose them.
 */
export function ConfirmBookingDialog({
  booking,
  disabled,
}: ConfirmBookingDialogProps) {
  const t = useDictionary().bookings;
  const email = useConfirmationEmail(booking.guid);
  const { draft, text, error, isLoading, isSending } = email;

  const edited =
    draft !== null && text !== null && !isSameText(text, draft.text);
  const complete = !!text?.subject.trim() && !!text.message.trim();

  return (
    <Dialog open={email.open} onOpenChange={email.handleOpenChange}>
      <DialogTrigger render={<Button size="sm" disabled={disabled} />}>
        <Check className="size-3.5" />
        {t.confirm}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader className="pr-8">
          <DialogTitle>
            {fill(t.email.title, { name: booking.name })}
          </DialogTitle>
          <DialogDescription className="break-words">
            {fill(t.email.intro, { email: booking.email })}{" "}
            {t.email.writtenIn[booking.locale]}
          </DialogDescription>
        </DialogHeader>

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
          onReset={edited ? () => email.setText(draft.text) : null}
          isSending={isSending}
          sendDisabled={disabled || isSending || isLoading || !complete}
          onSend={() => text && email.send(text)}
        />
      </DialogContent>
    </Dialog>
  );
}
