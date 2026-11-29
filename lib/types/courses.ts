// content.courses
// UNIQUE (organization_guid, slug), CHECK ^[a-z0-9]+(-[a-z0-9]+)*$; UNIQUE (organization_guid, position)
// UNIQUE (guid, organization_guid), referenced by content.lessons
export interface ContentCourse {
  guid: string; // default gen_random_uuid()
  organization_guid: string; // FK organizations ON DELETE RESTRICT
  slug: string;
  title: string; // 1–200 chars
  description: string; // plain text, up to 500 chars; default ''
  position: number; // display order
  is_draft: boolean; // default true; a draft course hides its lessons from students
  created_at: Date; // timestamptz
  updated_at: Date | null; // timestamptz
}
