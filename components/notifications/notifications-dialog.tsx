"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { DeviceSwitch } from "./device-switch";

/** Students' notification switch; teachers have it on the settings page. */
export function NotificationsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useDictionary().notifications;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription>{t.studentDescription}</DialogDescription>
        </DialogHeader>
        <DeviceSwitch />
      </DialogContent>
    </Dialog>
  );
}
