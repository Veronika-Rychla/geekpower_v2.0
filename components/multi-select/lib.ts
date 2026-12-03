import type { MultiSelectOption } from "./multi-select";

export interface OptionGroup<T extends string> {
  /** Undefined for the options that have no group. */
  label: string | undefined;
  options: MultiSelectOption<T>[];
}

/** Groups options by their `group`, in the order each group first appears. */
export function groupOptions<T extends string>(
  options: readonly MultiSelectOption<T>[],
): OptionGroup<T>[] {
  const groups = new Map<string | undefined, MultiSelectOption<T>[]>();
  for (const option of options) {
    const group = groups.get(option.group);
    if (group) group.push(option);
    else groups.set(option.group, [option]);
  }
  return [...groups].map(([label, options]) => ({ label, options }));
}

/** The select value of a group's own checkbox, which can't clash with an option's. */
export function groupValue(label: string) {
  return `\u0000group:${label}`;
}

function allPicked<T extends string>(group: OptionGroup<T>, value: T[]) {
  return group.options.every((option) => value.includes(option.value));
}

/** The picked options plus the checkbox of every group whose options are all picked. */
export function withGroupValues<T extends string>(
  groups: OptionGroup<T>[],
  value: T[],
): string[] {
  const ticked = groups.filter(
    (group) => group.label !== undefined && allPicked(group, value),
  );
  return [...value, ...ticked.map((group) => groupValue(group.label!))];
}

/**
 * Turns the select's new value back into picked options: ticking a group
 * picks all its options, unticking it drops them all.
 */
export function fromSelectValue<T extends string>(
  groups: OptionGroup<T>[],
  previous: T[],
  next: string[],
): T[] {
  const picked = new Set(next);
  for (const group of groups) {
    if (group.label === undefined) continue;
    const wasTicked = allPicked(group, previous);
    const isTicked = picked.has(groupValue(group.label));
    if (isTicked === wasTicked) continue;
    for (const option of group.options) {
      if (isTicked) picked.add(option.value);
      else picked.delete(option.value);
    }
  }
  return groups
    .flatMap((group) => group.options)
    .filter((option) => picked.has(option.value))
    .map((option) => option.value);
}
