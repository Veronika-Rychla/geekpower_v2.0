import type { AnnouncementType } from "@/lib/types";

export interface AnnouncementFields {
  type: AnnouncementType;
  title: string;
  body: string;
}

export interface AnnouncementFormProps {
  /** When set, the form edits this announcement; otherwise it creates a new one. */
  guid?: string;
  defaultValues?: AnnouncementFields;
  onSuccess: () => void;
}
