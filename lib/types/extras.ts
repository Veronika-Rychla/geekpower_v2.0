// Extras (db/2026-12-extras.sql): topics outside any course, readable by everyone in their org.
// No student progress is stored for them.

// content.extras
// UNIQUE (organization_guid, slug), CHECK ^[a-z0-9]+(-[a-z0-9]+)*$; UNIQUE (organization_guid, position)
export interface ContentExtra {
  guid: string; // default gen_random_uuid()
  organization_guid: string; // FK organizations ON DELETE RESTRICT
  slug: string;
  title: string; // 1–200 chars
  position: number; // display order
  is_draft: boolean; // default true; drafts are hidden from students
  created_at: Date; // timestamptz
  updated_at: Date | null; // timestamptz
}

// content.extra_sections
// UNIQUE (extra_guid, slug); UNIQUE (extra_guid, position)
export interface ContentExtraSection {
  guid: string; // default gen_random_uuid()
  extra_guid: string; // FK content.extras ON DELETE CASCADE
  slug: string;
  title: string; // 1–200 chars
  body: string; // MDX, see lib/mdx/lesson-mdx.ts
  position: number;
  is_draft: boolean; // default true
  created_at: Date; // timestamptz
  updated_at: Date | null; // timestamptz
  updated_by: string | null; // FK users ON DELETE SET NULL; who saved (or created) the current content
}

// content.extra_section_versions: earlier contents of a section, the newest 10 per section.
// updateExtraSection copies the row here before overwriting it when the title or body changes.
// INDEX (section_guid, saved_at DESC)
export interface ContentExtraSectionVersion {
  guid: string; // default gen_random_uuid()
  section_guid: string; // FK content.extra_sections ON DELETE CASCADE
  title: string;
  body: string;
  saved_at: Date; // timestamptz; when this content was saved (the section's updated_at, or created_at)
  saved_by: string | null; // FK users ON DELETE SET NULL
}
