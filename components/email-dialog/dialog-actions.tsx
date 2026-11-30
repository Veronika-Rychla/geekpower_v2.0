import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";

interface DialogActionsProps {
  labels: { cancel: string; send: string; sending: string };
  sendVariant?: ComponentProps<typeof Button>["variant"];
  /** Null while the text is unchanged: no reset button. */
  onReset: (() => void) | null;
  isSending: boolean;
  sendDisabled: boolean;
  onSend: () => void;
}

export function DialogActions({
  labels,
  sendVariant,
  onReset,
  isSending,
  sendDisabled,
  onSend,
}: DialogActionsProps) {
  const t = useDictionary().emailDialog;
  return (
    <DialogFooter>
      {onReset && (
        <Button
          type="button"
          variant="ghost"
          className="sm:mr-auto"
          disabled={isSending}
          onClick={onReset}
        >
          {t.reset}
        </Button>
      )}
      <DialogClose
        disabled={isSending}
        render={<Button type="button" variant="outline" />}
      >
        {labels.cancel}
      </DialogClose>
      <Button
        type="button"
        variant={sendVariant}
        disabled={sendDisabled}
        onClick={onSend}
      >
        {isSending ? labels.sending : labels.send}
      </Button>
    </DialogFooter>
  );
}
