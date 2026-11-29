"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { mobilePlatform } from "./lib";
import { isProbablyInstalled } from "./store";

/** How to add the app to the home screen by hand, for this phone's system. */
export function InstallAppDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useDictionary().install;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription>{t.description}</DialogDescription>
        </DialogHeader>
        <InstallSteps />
      </DialogContent>
    </Dialog>
  );
}

// Rendered only inside the open dialog, so `navigator` is there to read.
function InstallSteps() {
  const t = useDictionary().install;
  const steps = t.steps[mobilePlatform() ?? "android"];

  return (
    <>
      {isProbablyInstalled() && (
        <p className="rounded-lg bg-muted p-3">{t.probablyInstalled}</p>
      )}
      <ol className="list-decimal space-y-2 pl-5">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </>
  );
}
