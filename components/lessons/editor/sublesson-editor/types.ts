import type { ContentResult } from "@/lib/actions/lessons/content";
import type { SavedStamp, SublessonVersionSummary } from "@/lib/lessons";

export interface SublessonFields {
  title: string;
  slug: string;
  body: string;
  isDraft: boolean;
}

/** A section of a lesson or an Extra: the page passes the server actions that fit. */
export interface SublessonEditorProps {
  /** The title of the lesson or Extra the section is in. */
  parentTitle: string;
  /** Replaces the hint under the title, which speaks of a lesson. */
  titleHint?: string;
  /** Where Cancel leads. */
  cancelHref: string;
  /** The existing section being edited; omitted for a new one. */
  sublesson?: { guid: string } & SublessonFields;
  /** Server action creating or updating the section. */
  save: (input: SublessonFields) => Promise<ContentResult>;
  /** The section's saved versions, for the History menu (existing sections only). */
  history?: {
    current: SavedStamp;
    versions: SublessonVersionSummary[];
    /** Server action reading a version's content. */
    load: (
      versionGuid: string,
    ) => Promise<{ title: string; body: string } | null>;
  };
}
