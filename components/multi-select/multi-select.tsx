"use client";

import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  fromSelectValue,
  groupOptions,
  pickedChips,
  pickedGroups,
  withGroupValues,
} from "./lib";
import { SingleLineChips, WrappingChips } from "./multi-select-chips";
import { MultiSelectOptions } from "./multi-select-options";

export interface MultiSelectOption<T extends string> {
  value: T;
  label: string;
  /** Options with the same group are listed together under it as a heading. */
  group?: string;
}

interface MultiSelectProps<T extends string> {
  id?: string;
  /** For a select without a visible label. */
  ariaLabel?: string;
  options: readonly MultiSelectOption<T>[];
  value: T[];
  onValueChange: (value: T[]) => void;
  /** Shown in the closed select while nothing is picked. */
  placeholder?: string;
  invalid?: boolean;
  onBlur?: () => void;
  /** Keeps the closed select one line high: the chips that fit, then "+N", all of them on hover. */
  singleLine?: boolean;
}

/**
 * A select that picks several options, each with a checkbox. Closed, it shows
 * the picked labels as chips, in option order (a group with all its options
 * picked as one chip). Options with a `group` are listed under it, and
 * ticking the group picks all of them. For react-hook-form, wrap it in a `Controller`.
 */
export function MultiSelect<T extends string>({
  id,
  ariaLabel,
  options,
  value,
  onValueChange,
  placeholder,
  invalid,
  onBlur,
  singleLine,
}: MultiSelectProps<T>) {
  const groups = groupOptions(options);
  const chips = pickedChips(groups, value);

  return (
    <Select<string, true>
      multiple
      value={withGroupValues(groups, value)}
      onValueChange={(next) =>
        onValueChange(fromSelectValue(groups, value, next))
      }
      onOpenChange={(open) => !open && onBlur?.()}
    >
      {/* Without singleLine it grows to more lines when the chips don't fit on one. */}
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={invalid}
        className={cn(
          "w-full cursor-pointer",
          !singleLine &&
            "py-1.5 whitespace-normal *:data-[slot=select-value]:line-clamp-none data-[size=default]:h-auto data-[size=default]:min-h-9",
        )}
      >
        {/* line-clamp-none makes the value a block, so the chips get their own flex row. */}
        <SelectValue className="min-w-0">
          {chips.length === 0 ? (
            <span className="text-muted-foreground">{placeholder}</span>
          ) : singleLine ? (
            <SingleLineChips
              chips={chips}
              picked={pickedGroups(groups, value)}
            />
          ) : (
            <WrappingChips chips={chips} />
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <MultiSelectOptions groups={groups} />
      </SelectContent>
    </Select>
  );
}
