"use client";

import { useState, useTransition } from "react";
import { Check, X } from "lucide-react";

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
import { setBookingStatus } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import type { Booking } from "@/lib/types";

interface BookingStatusActionsProps {
  booking: Pick<Booking, "guid" | "name" | "status">;
}

/** Confirm/Decline for a pending request, Cancel for a confirmed lesson. Each one emails the visitor. */
export function BookingStatusActions({ booking }: BookingStatusActionsProps) {
  const t = useDictionary().bookings;
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(
    status: "confirmed" | "declined" | "cancelled",
    done?: () => void,
  ) {
    startTransition(async () => {
      const result = await setBookingStatus(booking.guid, status);
      setError(result.success ? null : result.error);
      done?.();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap justify-end gap-1.5">
        {booking.status === "pending" && (
          <>
            <Button
              size="sm"
              disabled={isPending}
              onClick={() => run("confirmed")}
            >
              <Check className="size-3.5" />
              {t.confirm}
            </Button>
            <ConfirmDialog
              trigger={t.decline}
              title={fill(t.declineTitle, { name: booking.name })}
              body={fill(t.statusDialogBody, { name: booking.name })}
              disabled={isPending}
              onConfirm={(close) => run("declined", close)}
            />
          </>
        )}
        {booking.status === "confirmed" && (
          <ConfirmDialog
            trigger={t.cancel}
            title={fill(t.cancelTitle, { name: booking.name })}
            body={fill(t.statusDialogBody, { name: booking.name })}
            disabled={isPending}
            onConfirm={(close) => run("cancelled", close)}
          />
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

interface ConfirmDialogProps {
  trigger: string;
  title: string;
  body: string;
  disabled: boolean;
  onConfirm: (close: () => void) => void;
}

function ConfirmDialog({
  trigger,
  title,
  body,
  disabled,
  onConfirm,
}: ConfirmDialogProps) {
  const t = useDictionary().bookings;
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button size="sm" variant="outline" disabled={disabled} />}
      >
        <X className="size-3.5" />
        {trigger}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{body}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {t.keep}
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            disabled={disabled}
            onClick={() => onConfirm(() => setOpen(false))}
          >
            {disabled ? t.working : trigger}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
