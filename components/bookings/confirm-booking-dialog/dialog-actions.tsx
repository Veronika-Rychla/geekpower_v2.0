import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";

interface DialogActionsProps {
  /** Null while the text is unchanged: no reset button. */
  onReset: (() => void) | null;
  isSending: boolean;
  sendDisabled: boolean;
  onSend: () => void;
}

export function DialogActions({
  onReset,
  isSending,
  sendDisabled,
  onSend,
}: DialogActionsProps) {
  const t = useDictionary().bookings;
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
          {t.email.reset}
        </Button>
      )}
      <DialogClose render={<Button type="button" variant="outline" />}>
        {t.keep}
      </DialogClose>
      <Button type="button" disabled={sendDisabled} onClick={onSend}>
        {isSending ? t.email.sending : t.email.send}
      </Button>
    </DialogFooter>
  );
}
