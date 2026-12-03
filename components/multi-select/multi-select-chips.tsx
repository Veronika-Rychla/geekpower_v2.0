"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Chip, OptionGroup } from "./lib";
import { useVisibleCount } from "./use-visible-count";

function ChipView({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-primary",
        className,
      )}
    >
      {label}
    </span>
  );
}

/** The picked options, each group's under its label as a heading. */
function PickedList({ groups }: { groups: OptionGroup<string>[] }) {
  return groups.map(({ label, options }) => {
    const items = options.map((option) => (
      <span key={option.value} className={cn(label !== undefined && "pl-3")}>
        {option.label}
      </span>
    ));
    if (label === undefined) return items;
    return [
      <span key={`group:${label}`} className="font-semibold">
        {label}
      </span>,
      ...items,
    ];
  });
}

/** The picked options as chips, wrapping onto more lines. */
export function WrappingChips({ chips }: { chips: Chip[] }) {
  return (
    <span className="flex flex-wrap gap-[5px]">
      {chips.map((chip) => (
        <ChipView
          key={chip.key}
          label={chip.label}
          className="whitespace-normal"
        />
      ))}
    </span>
  );
}

/**
 * The chips that fit on one line, then "+N" for the rest. While some are
 * hidden, hovering the chips lists every picked option, under its group.
 */
export function SingleLineChips({
  chips,
  picked,
}: {
  chips: Chip[];
  /** The picked options by group (`pickedGroups`). */
  picked: OptionGroup<string>[];
}) {
  const key = chips.map((chip) => chip.key).join("\n");
  const { lineRef, measureRef, visible } = useVisibleCount(key, chips.length);
  const hidden = chips.length - visible;

  const line = (
    <span className="flex w-full min-w-0 gap-[5px] overflow-hidden">
      {chips.slice(0, visible).map((chip) => (
        <ChipView
          key={chip.key}
          label={chip.label}
          className="min-w-0 truncate"
        />
      ))}
      {hidden > 0 && <ChipView label={`+${hidden}`} className="shrink-0" />}
    </span>
  );

  return (
    <span ref={lineRef} className="relative flex w-full min-w-0">
      <span
        ref={measureRef}
        aria-hidden
        className="invisible absolute flex gap-[5px]"
      >
        {chips.map((chip) => (
          <ChipView key={chip.key} label={chip.label} />
        ))}
        <ChipView label={`+${chips.length}`} />
      </span>
      {hidden > 0 ? (
        <Tooltip>
          <TooltipTrigger render={<span className="flex w-full min-w-0" />}>
            {line}
          </TooltipTrigger>
          <TooltipContent className="flex-col items-start gap-0.5">
            <PickedList groups={picked} />
          </TooltipContent>
        </Tooltip>
      ) : (
        line
      )}
    </span>
  );
}
