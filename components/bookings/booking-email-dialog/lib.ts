import type { BookingEmailText } from "@/lib/types";

export function isSameText(a: BookingEmailText, b: BookingEmailText): boolean {
  return (
    a.subject === b.subject &&
    a.message === b.message &&
    a.signature === b.signature &&
    (a.includeAutomaticPart ?? true) === (b.includeAutomaticPart ?? true)
  );
}
