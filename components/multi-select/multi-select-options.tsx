import { SelectGroup } from "@/components/ui/select";
import type { OptionGroup } from "./lib";
import { groupValue } from "./lib";
import { MultiSelectItem } from "./multi-select-item";

/**
 * The options, each group under its own checkbox (ticked while all of its
 * options are picked) with its options indented below it.
 */
export function MultiSelectOptions<T extends string>({
  groups,
}: {
  groups: OptionGroup<T>[];
}) {
  return groups.map(({ label, options }) => {
    const items = options.map((option) => (
      <MultiSelectItem
        key={option.value}
        value={option.value}
        className={label === undefined ? undefined : "pl-6"}
      >
        {option.label}
      </MultiSelectItem>
    ));
    if (label === undefined) return items;
    return (
      <SelectGroup key={label} className="p-0">
        <MultiSelectItem value={groupValue(label)} className="font-medium">
          {label}
        </MultiSelectItem>
        {items}
      </SelectGroup>
    );
  });
}
