import { Button } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";
import type { Availability } from "./use-availability";

type SaveBarProps = Pick<
  Availability,
  "status" | "dirty" | "isSaving" | "save"
>;

export function SaveBar({ status, dirty, isSaving, save }: SaveBarProps) {
  const t = useDictionary().bookings.availability;
  return (
    <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border">
      <span
        role="status"
        className={cn(
          "text-sm",
          status === "failed" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {status === "failed"
          ? t.saveFailed
          : dirty
            ? t.unsaved
            : status === "saved"
              ? t.saved
              : null}
      </span>
      <Button onClick={save} disabled={!dirty || isSaving}>
        {isSaving ? t.saving : t.save}
      </Button>
    </div>
  );
}
