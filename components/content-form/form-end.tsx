import type { UseFormRegisterReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";

/** The end of a course or lesson dialog's form: the draft checkbox, the save error and the buttons. */
export function ContentFormEnd({
  draftField,
  error,
  isSubmitting,
  submitLabel,
}: {
  draftField: UseFormRegisterReturn;
  error: string | null;
  isSubmitting: boolean;
  submitLabel: string;
}) {
  const { common } = useDictionary();

  return (
    <>
      <label className="flex items-center gap-1.5 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          {...draftField}
        />
        {common.draftHiddenCheckbox}
      </label>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>
          {common.cancel}
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? common.saving : submitLabel}
        </Button>
      </DialogFooter>
    </>
  );
}
