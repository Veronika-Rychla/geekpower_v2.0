import "server-only";

import type { Role } from "@/lib/types";

export interface SublessonMeta {
  guid: string;
  slug: string;
  title: string;
  /** "01 - Title" for published sections, the bare title for drafts. */
  displayTitle: string;
  isDraft: boolean;
  completedAt: string | null;
}

export interface LessonMeta {
  guid: string;
  slug: string;
  title: string;
  /** "01 - Title" for published lessons, the bare title for drafts. */
  displayTitle: string;
  isDraft: boolean;
  sublessons: SublessonMeta[];
}

export interface AccessUser {
  guid: string;
  role: Role;
  organizationGuid: string;
}

export interface StudentSummary {
  guid: string;
  firstName: string;
  lastName: string;
  email: string;
  unlockedLessonCount: number;
  totalLessonCount: number;
  completedSublessonCount: number;
  totalSublessonCount: number;
}

export interface StudentLessonDetail extends LessonMeta {
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface ContentRow {
  guid: string;
  slug: string;
  title: string;
  is_draft: boolean;
}

export interface SublessonRow extends ContentRow {
  lesson_guid: string;
}
