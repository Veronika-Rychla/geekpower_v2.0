import "server-only";

import type { Role, SectionMeta } from "@/lib/types";

export interface SublessonMeta extends SectionMeta {
  completedAt: string | null;
}

/** What identifies a course in links, headings and pickers. */
export interface CourseRef {
  guid: string;
  slug: string;
  title: string;
}

export interface CourseMeta extends CourseRef {
  description: string;
  isDraft: boolean;
  lessons: LessonMeta[];
}

export interface LessonMeta {
  course: CourseRef;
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
  /** False until they set one from the invite link. */
  hasPassword: boolean;
  unlockedLessonCount: number;
  totalLessonCount: number;
  completedSublessonCount: number;
  totalSublessonCount: number;
}

export interface StudentLessonDetail extends LessonMeta {
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface StudentCourseDetail extends CourseMeta {
  /** Lessons can be unlocked, and the student sees the unlocked ones, only once this is true. */
  unlocked: boolean;
  unlockedAt: string | null;
  lessons: StudentLessonDetail[];
}

export interface ContentRow {
  guid: string;
  slug: string;
  title: string;
  is_draft: boolean;
}

export interface CourseRow extends ContentRow {
  description: string;
}

export interface LessonRow extends ContentRow {
  course_guid: string;
}

export interface SublessonRow extends ContentRow {
  lesson_guid: string;
}
