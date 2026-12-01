"use client";

import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MultiSelectItem } from "./multi-select-item";

export interface MultiSelectOption<T extends string> {
  value: T;
  label: string;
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
}

/**
 * A select that picks several options, each with a checkbox. Closed, it shows
 * the picked labels as chips, in option order. For react-hook-form, wrap it in a `Controller`.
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
}: MultiSelectProps<T>) {
  const picked = options.filter((option) => value.includes(option.value));

  return (
    <Select<T, true>
      multiple
      value={value}
      onValueChange={(next) => onValueChange(next)}
      onOpenChange={(open) => !open && onBlur?.()}
    >
      {/* Grows to more lines when the chips don't fit on one. */}
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={invalid}
        className="w-full cursor-pointer py-1.5 whitespace-normal *:data-[slot=select-value]:line-clamp-none data-[size=default]:h-auto data-[size=default]:min-h-9"
      >
        {/* line-clamp-none makes the value a block, so the chips get their own flex row. */}
        <SelectValue className="min-w-0">
          {picked.length > 0 ? (
            <span className="flex flex-wrap gap-[5px]">
              {picked.map((option) => (
                <span
                  key={option.value}
                  className="rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                >
                  {option.label}
                </span>
              ))}
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((option) => (
          <MultiSelectItem key={option.value} value={option.value}>
            {option.label}
          </MultiSelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
