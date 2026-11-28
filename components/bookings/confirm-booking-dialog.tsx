"use client";

import { useId, useState, useTransition } from "react";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getBookingConfirmationDraft, setBookingStatus } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import {
  BOOKING_EMAIL_MESSAGE_MAX_LENGTH,
  BOOKING_EMAIL_SIGNATURE_MAX_LENGTH,
  BOOKING_EMAIL_SUBJECT_MAX_LENGTH,
  type Booking,
  type BookingEmailDraft,
  type BookingEmailText,
} from "@/lib/types";

interface ConfirmBookingDialogProps {
  booking: Pick<Booking, "guid" | "name" | "email" | "locale">;
  disabled: boolean;
}

function isSameText(a: BookingEmailText, b: BookingEmailText): boolean {
  return (
    a.subject === b.subject &&
    a.message === b.message &&
    a.signature === b.signature
  );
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
  const id = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<BookingEmailDraft | null>(null);
  const [text, setText] = useState<BookingEmailText | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, startLoading] = useTransition();
  const [isSending, startSending] = useTransition();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next || isLoading) return;

    setError(null);
    startLoading(async () => {
      try {
        const result = await getBookingConfirmationDraft(booking.guid);
        if (!result.success) {
          setError(result.error);
          return;
        }
        setDraft(result.draft);
        // Untouched text follows the latest draft (the call link may have changed); edits stay
        setText((current) =>
          current && draft && !isSameText(current, draft.text)
            ? current
            : result.draft.text,
        );
      } catch {
        setError(t.email.loadFailed);
      }
    });
  }

  function send(email: BookingEmailText) {
    setError(null);
    startSending(async () => {
      try {
        const result = await setBookingStatus(booking.guid, "confirmed", email);
        if (result.success) {
          setOpen(false);
        } else {
          setError(result.error);
        }
      } catch {
        setError(t.email.sendFailed);
      }
    });
  }

  function field(name: keyof BookingEmailText) {
    return {
      id: `${id}-${name}`,
      value: text?.[name] ?? "",
      disabled: isSending,
      onChange: (event: { target: { value: string } }) => {
        const { value } = event.target;
        setText((current) => current && { ...current, [name]: value });
      },
    };
  }

  const edited =
    draft !== null && text !== null && !isSameText(text, draft.text);
  const complete = !!text?.subject.trim() && !!text.message.trim();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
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
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-subject`}>{t.email.subject}</Label>
              <Input
                {...field("subject")}
                maxLength={BOOKING_EMAIL_SUBJECT_MAX_LENGTH}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-message`}>{t.email.message}</Label>
              <Textarea
                {...field("message")}
                maxLength={BOOKING_EMAIL_MESSAGE_MAX_LENGTH}
                aria-describedby={`${id}-hint`}
                className="min-h-32"
              />
              <p id={`${id}-hint`} className="text-xs text-muted-foreground">
                {t.email.messageHint}
                {!draft.meeting && ` ${t.email.noMeetingUrl}`}
              </p>
            </div>
            <div className="flex flex-col gap-2 rounded-md border border-dashed border-border p-3">
              <p className="text-xs text-muted-foreground">
                {t.email.automatic}
              </p>
              <div lang={booking.locale} className="flex flex-col gap-2">
                {draft.meeting && (
                  <p className="break-all">
                    {draft.meeting.label}:{" "}
                    <span className="text-primary underline underline-offset-4">
                      {draft.meeting.url}
                    </span>
                  </p>
                )}
                <p className="text-primary underline underline-offset-4">
                  {draft.calendar.linkLabel}
                </p>
                <p>{draft.calendar.hint}</p>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-signature`}>{t.email.signature}</Label>
              <Textarea
                {...field("signature")}
                maxLength={BOOKING_EMAIL_SIGNATURE_MAX_LENGTH}
                className="min-h-0"
              />
            </div>
          </div>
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

        <DialogFooter>
          {edited && (
            <Button
              type="button"
              variant="ghost"
              className="sm:mr-auto"
              disabled={isSending}
              onClick={() => setText(draft.text)}
            >
              {t.email.reset}
            </Button>
          )}
          <DialogClose render={<Button type="button" variant="outline" />}>
            {t.keep}
          </DialogClose>
          <Button
            type="button"
            disabled={disabled || isSending || isLoading || !complete}
            onClick={() => text && send(text)}
          >
            {isSending ? t.email.sending : t.email.send}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
