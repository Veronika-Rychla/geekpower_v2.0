import type { ContentRow } from "../types";

/** Numbers published items 1, 2, 3… in order; drafts don't take a number, so students never see gaps. */
export function withDisplayTitles<T extends ContentRow>(
  rows: T[],
): (T & { displayTitle: string })[] {
  let number = 0;
  return rows.map((row) => ({
    ...row,
    displayTitle: row.is_draft
      ? row.title
      : `${String(++number).padStart(2, "0")} - ${row.title}`,
  }));
}
