import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { panelClassName } from "./constants";

/** Shown once the new password is saved. */
export function PasswordChanged() {
  const { common, changePassword: t } = useDictionary();

  return (
    <div className={panelClassName}>
      <DialogHeader>
        <DialogTitle>{t.doneTitle}</DialogTitle>
        <DialogDescription>{t.doneDescription}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose render={<Button />}>{common.done}</DialogClose>
      </DialogFooter>
    </div>
  );
}
