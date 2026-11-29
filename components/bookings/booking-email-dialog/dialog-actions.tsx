import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import type { BookingEmailStatus } from "@/lib/types";
import { DECISIONS } from "./constants";

interface DialogActionsProps {
  status: BookingEmailStatus;
  /** Null while the text is unchanged: no reset button. */
  onReset: (() => void) | null;
  isSending: boolean;
  sendDisabled: boolean;
  onSend: () => void;
}

export function DialogActions({
  status,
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
      <Button
        type="button"
        variant={DECISIONS[status].sendVariant}
        disabled={sendDisabled}
        onClick={onSend}
      >
        {isSending ? t.email[status].sending : t.email[status].send}
      </Button>
    </DialogFooter>
  );
}
