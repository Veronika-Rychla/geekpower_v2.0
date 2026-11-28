import { useState } from "react";
import { X } from "lucide-react";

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
import { useDictionary } from "@/components/i18n-provider";

interface ConfirmDialogProps {
  trigger: string;
  title: string;
  body: string;
  disabled: boolean;
  onConfirm: (close: () => void) => void;
}

/** Asks before declining or cancelling. */
export function ConfirmDialog({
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
