import type { CourseRef } from "@/lib/lessons";

export interface LessonFields {
  title: string;
  slug: string;
  isDraft: boolean;
  courseGuid: string;
}

export interface LessonDialogProps {
  /** Pass an existing lesson to edit it; omit to create a new one. */
  lesson?: { guid: string; title: string; slug: string; isDraft: boolean };
  /** The course the lesson is in, or the one a new lesson goes into. */
  courseGuid: string;
  /** The org's courses: an existing lesson can be moved to another one. */
  courses: CourseRef[];
}
