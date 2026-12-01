import type { Dictionary } from "@/lib/dictionary";

/** What can be deleted; each has its own wording in messages/*.json `deleteDialog.items`. */
export type DeleteItem = keyof Dictionary["deleteDialog"]["items"];

export interface DeleteDialogProps {
  /** What is being deleted. */
  item: DeleteItem;
  /** The item's title, quoted in the confirmation text. */
  title: string;
  /** Server action with the item's id already bound, e.g. `deleteBlogPost.bind(null, guid)`. */
  onDelete: () => Promise<unknown>;
  /** Extra consequences to spell out, e.g. lost student progress. */
  description?: string;
  /**
   * When set, Delete stays disabled until this phrase is typed, e.g. `delete ${title}`
   * (`deleteDialog.confirmPhrase`).
   * Emoji and repeated spaces don't have to be typed (see `normalizeConfirmText`).
   */
  confirmText?: string;
  /** Only the Admin can delete it: the button is in the admin color. */
  adminOnly?: boolean;
}
