"use client";

import { useState } from "react";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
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
import { ReportBugForm } from "./report-bug-form";

/** The "Report a bug" form from the user menu, then a thank-you once it's sent. */
export function ReportBugDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useDictionary().bugReports;
  const [sent, setSent] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setSent(false);
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        {sent ? (
          <>
            <DialogHeader>
              <DialogTitle>{t.sentTitle}</DialogTitle>
              <DialogDescription>{t.sentText}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>
                {t.close}
              </DialogClose>
              <Link
                href="/bug-reports"
                className={buttonVariants()}
                onClick={() => onOpenChange(false)}
              >
                {t.myTitle}
              </Link>
            </DialogFooter>
          </>
        ) : (
          <ReportBugForm onSent={() => setSent(true)} />
        )}
      </DialogContent>
    </Dialog>
  );
}
