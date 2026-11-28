export const ANNOUNCEMENT_TYPES = ["Announcement", "Update"] as const;

export type AnnouncementType = (typeof ANNOUNCEMENT_TYPES)[number];

// public.announcements
export interface Announcement {
  guid: string;
  organization_guid: string; // FK organizations ON DELETE RESTRICT
  type: AnnouncementType;
  title: string;
  body: string;
  author_guid: string;
  created_at: Date; // timestamptz
  updated_at: Date | null; // timestamptz
}

export interface AnnouncementView {
  guid: string;
  type: AnnouncementType;
  title: string;
  body: string;
  authorName: string;
  createdAt: string; // timestamptz
  updatedAt: string | null; // timestamptz
}
