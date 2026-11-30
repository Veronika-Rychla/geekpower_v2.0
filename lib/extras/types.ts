import "server-only";

import type { SavedStamp } from "@/lib/lessons";
import type { SectionMeta } from "@/lib/types";

export interface ExtraMeta {
  guid: string;
  slug: string;
  title: string;
  isDraft: boolean;
  sections: SectionMeta[];
}

/** What identifies an Extra in its section editor. */
export interface ExtraSummary {
  guid: string;
  slug: string;
  title: string;
}

export interface EditableExtraSection {
  guid: string;
  extra: ExtraSummary;
  slug: string;
  title: string;
  body: string;
  isDraft: boolean;
  /** When and by whom the current content was saved. */
  saved: SavedStamp;
}
