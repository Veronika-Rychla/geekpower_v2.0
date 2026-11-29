import { z } from "zod";
import { guidSchema } from "@/lib/actions/input";

/** Shared by the drag-and-drop reorder actions (courses, lessons, sections). */

export type ReorderResult = { error: string } | { success: true };

/** Distinct guids in their new display order. */
export const orderSchema = z
  .array(guidSchema)
  .max(1000)
  .refine((guids) => new Set(guids).size === guids.length);

/** True when `ordered` is a permutation of `current`, i.e. nothing was added or removed since the page loaded. */
export function isSameSet(ordered: string[], current: string[]): boolean {
  const currentSet = new Set(current);
  return (
    ordered.length === currentSet.size &&
    ordered.every((guid) => currentSet.has(guid))
  );
}
