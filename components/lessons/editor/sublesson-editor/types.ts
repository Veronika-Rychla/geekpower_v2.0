import type { SavedStamp, SublessonVersionSummary } from "@/lib/lessons";

export interface SublessonFields {
  title: string;
  slug: string;
  body: string;
  isDraft: boolean;
}

export interface SublessonEditorProps {
  lesson: { guid: string; slug: string; title: string };
  /** When set, the editor updates this section; otherwise it creates a new one in `lesson`. */
  sublesson?: { guid: string } & SublessonFields;
  /** The section's saved versions, for the History menu (existing sections only). */
  history?: { current: SavedStamp; versions: SublessonVersionSummary[] };
}
