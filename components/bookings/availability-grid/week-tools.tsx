import { Copy, Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";
import { BOOKING_BACKGROUNDS } from "./constants";

interface WeekToolsProps {
  canCopy: boolean;
  onCopy: () => void;
  onClear: () => void;
}

export function WeekTools({ canCopy, onCopy, onClear }: WeekToolsProps) {
  const t = useDictionary().bookings.availability;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" onClick={onCopy} disabled={!canCopy}>
        <Copy className="size-3.5" />
        {t.copyPrevious}
      </Button>
      <Button size="sm" variant="ghost" onClick={onClear}>
        <Eraser className="size-3.5" />
        {t.clear}
      </Button>
      <Legend />
    </div>
  );
}

function Legend() {
  const { availability: t, statuses } = useDictionary().bookings;
  const items = [
    { label: t.legendOpen, className: "bg-primary/80" },
    { label: statuses.pending, className: BOOKING_BACKGROUNDS.pending },
    { label: statuses.confirmed, className: BOOKING_BACKGROUNDS.confirmed },
    { label: t.legendClosed, className: "border border-border bg-background" },
  ];
  return (
    <ul className="ml-auto flex flex-wrap gap-3 text-xs text-muted-foreground">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span className={cn("size-3 rounded-sm", item.className)} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
