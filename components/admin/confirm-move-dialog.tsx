"use client";

import { useState, useTransition, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";

interface ConfirmMoveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Who moves, and the names of the orgs they leave and join. */
  name: string;
  from: string;
  to: string;
  /** What the move does to them, one paragraph each. */
  consequences: ReactNode;
  /** Moves them; returns an error to show, or null when done. */
  onConfirm: () => Promise<string | null>;
}

/** Admin only: the last step before moving a teacher or student to another org. */
export function ConfirmMoveDialog({
  open,
  onOpenChange,
  name,
  from,
  to,
  consequences,
  onConfirm,
}: ConfirmMoveDialogProps) {
  const { common, admin: t, errors } = useDictionary();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    if (isPending) return;
    setError(null);
    onOpenChange(next);
  }

  function confirm() {
    setError(null);
    startTransition(async () => {
      try {
        setError(await onConfirm());
      } catch (cause) {
        console.error(cause);
        setError(errors.unexpected);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{fill(t.confirmMoveTitle, { name })}</DialogTitle>
          <DialogDescription>
            {fill(t.confirmMoveBody, { name, from, to })}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          {consequences}
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <DialogClose
            render={<Button type="button" variant="outline" />}
            disabled={isPending}
          >
            {common.cancel}
          </DialogClose>
          <Button variant="destructive" disabled={isPending} onClick={confirm}>
            {isPending ? t.moving : t.confirmMove}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
