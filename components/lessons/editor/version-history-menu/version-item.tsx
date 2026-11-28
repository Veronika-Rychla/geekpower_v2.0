import { Check } from "lucide-react";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { formatDateTime } from "@/lib/dates";
import type { SavedStamp } from "@/lib/lessons";
import { useDictionary, useLocale } from "@/components/i18n-provider";

export function VersionItem({
  stamp,
  label,
  selected,
  onClick,
}: {
  stamp: SavedStamp;
  label?: string;
  selected: boolean;
  onClick: () => void;
}) {
  const t = useDictionary().editor;
  const locale = useLocale();

  return (
    <DropdownMenuItem onClick={onClick}>
      <Check className={selected ? undefined : "invisible"} />
      <span className="flex min-w-0 flex-col">
        <span>
          {formatDateTime(stamp.savedAt, locale)}
          {label && <span className="text-muted-foreground"> · {label}</span>}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {stamp.savedBy ?? t.unknownAuthor}
        </span>
      </span>
    </DropdownMenuItem>
  );
}
