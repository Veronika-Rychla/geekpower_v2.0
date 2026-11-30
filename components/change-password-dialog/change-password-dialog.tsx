"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { ChangePasswordForm } from "./change-password-form";

/** The "Change password" button and the dialog it opens. Closing it clears the form. */
export function ChangePasswordDialog() {
  const t = useDictionary().changePassword;

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        {t.open}
      </DialogTrigger>
      <DialogContent className="bg-transparent p-0 ring-0 sm:max-w-sm">
        <ChangePasswordForm />
      </DialogContent>
    </Dialog>
  );
}
