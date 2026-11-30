/** A section as menus and lists show it, whether it belongs to a lesson or an Extra. */
export interface SectionMeta {
  guid: string;
  slug: string;
  title: string;
  /** "01 - Title" for published sections, the bare title for drafts. */
  displayTitle: string;
  isDraft: boolean;
  /** When this user finished it. Only lessons track that. */
  completedAt?: string | null;
}
