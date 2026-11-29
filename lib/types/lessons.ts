// content.lessons
// UNIQUE (organization_guid, slug), CHECK ^[a-z0-9]+(-[a-z0-9]+)*$; UNIQUE (course_guid, position)
// Sections, versions and progress belong to the lesson's org through lesson_guid.
export interface ContentLesson {
  guid: string; // default gen_random_uuid()
  organization_guid: string; // FK organizations ON DELETE RESTRICT
  // FK (course_guid, organization_guid) content.courses ON DELETE RESTRICT: always a course of the same org
  course_guid: string;
  slug: string;
  title: string; // 1–200 chars
  position: number; // display order within the course
  is_draft: boolean; // default true; drafts are hidden from students
  created_at: Date; // timestamptz
  updated_at: Date | null; // timestamptz
}

// content.sublessons (a lesson's sections)
// UNIQUE (lesson_guid, slug); UNIQUE (lesson_guid, position)
export interface ContentSublesson {
  guid: string; // default gen_random_uuid()
  lesson_guid: string; // FK content.lessons ON DELETE CASCADE
  slug: string;
  title: string; // 1–200 chars
  body: string; // MDX, see lib/mdx/lesson-mdx.ts
  position: number;
  is_draft: boolean; // default true
  created_at: Date; // timestamptz
  updated_at: Date | null; // timestamptz
  updated_by: string | null; // FK users ON DELETE SET NULL; who saved (or created) the current content
}

// content.sublesson_versions: earlier contents of a section, the newest 10 per section.
// updateSublesson copies the row here before overwriting it when the title or body changes.
// INDEX (sublesson_guid, saved_at DESC)
export interface ContentSublessonVersion {
  guid: string; // default gen_random_uuid()
  sublesson_guid: string; // FK content.sublessons ON DELETE CASCADE
  title: string;
  body: string;
  saved_at: Date; // timestamptz; when this content was saved (the section's updated_at, or created_at)
  saved_by: string | null; // FK users ON DELETE SET NULL
}
