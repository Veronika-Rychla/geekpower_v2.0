/** A lesson a word can belong to, as this user may see it. */
export interface LessonOption {
  guid: string;
  slug: string;
  /** "01 - Title" for published lessons, the bare title for drafts. */
  title: string;
  courseTitle: string;
}
