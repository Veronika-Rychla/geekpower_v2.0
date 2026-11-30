import type { EmailText } from "@/lib/types";

export function isSameText(a: EmailText, b: EmailText): boolean {
  return (
    a.subject === b.subject &&
    a.message === b.message &&
    a.signature === b.signature &&
    (a.includeAutomaticPart ?? true) === (b.includeAutomaticPart ?? true)
  );
}
