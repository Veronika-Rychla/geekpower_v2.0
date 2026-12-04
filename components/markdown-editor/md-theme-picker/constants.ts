/**
 * The picker's Palette icon in color: the outline (its 1st child) in the Markdown bold
 * color, and the four paint dots (2nd to 5th) in link, code, red and emphasis. The
 * Markdown colors follow what's picked.
 */
export const PALETTE_ICON_CLASS = [
  "[&>:nth-child(1)]:stroke-(--md-strong)",
  "[&>:nth-child(2)]:fill-(--md-link) [&>:nth-child(2)]:stroke-(--md-link)",
  "[&>:nth-child(3)]:fill-(--md-code) [&>:nth-child(3)]:stroke-(--md-code)",
  "[&>:nth-child(4)]:fill-destructive [&>:nth-child(4)]:stroke-destructive",
  "[&>:nth-child(5)]:fill-(--md-em) [&>:nth-child(5)]:stroke-(--md-em)",
].join(" ");
