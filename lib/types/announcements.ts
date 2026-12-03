export const ANNOUNCEMENT_TYPES = ["Announcement", "Update"] as const;

export type AnnouncementType = (typeof ANNOUNCEMENT_TYPES)[number];

export interface AnnouncementView {
  guid: string;
  type: AnnouncementType;
  title: string;
  body: string;
  authorName: string;
  createdAt: string; // timestamptz
  updatedAt: string | null; // timestamptz
}
