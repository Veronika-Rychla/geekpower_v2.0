import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";

export function FormFooter({ submitting }: { submitting: boolean }) {
  const { common, changePassword: t } = useDictionary();

  return (
    <DialogFooter>
      <DialogClose render={<Button type="button" variant="outline" />}>
        {common.cancel}
      </DialogClose>
      <Button type="submit" disabled={submitting}>
        {submitting ? common.saving : t.submit}
      </Button>
    </DialogFooter>
  );
}
