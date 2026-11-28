/** Drops emoji (awkward to type) and collapses whitespace; letters, diacritics and case must still match. */
export function normalizeConfirmText(text: string): string {
  return text
    .replace(/\p{Extended_Pictographic}|\u{FE0F}|\u{200D}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}
