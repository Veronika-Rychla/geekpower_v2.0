/*
 * Courses, their lessons and the lessons' sections (sublessons) live in
 * content.courses, content.lessons and content.sublessons, ordered by
 * `position`. Drafts are visible to teachers only; students see published
 * sections of published lessons, in published courses, they've been unlocked.
 *
 * Every query is scoped to one org (`organizationGuid`): courses and lessons
 * carry it, sections are scoped through their lesson.
 */

export type {
  CourseRef,
  CourseMeta,
  SublessonMeta,
  LessonMeta,
  StudentSummary,
  StudentLessonDetail,
  StudentCourseDetail,
} from "./types";
export { getInteractions } from "./progress";
export { getCourses, getCourse } from "./courses";
export { getLessons, getLesson, getSublessonBody } from "./access";
export {
  type AccessibleSublesson,
  getAccessibleSublesson,
} from "./accessible-sublesson";
export {
  type LessonSummary,
  getLessonSummary,
  type EditableSublesson,
  getEditableSublesson,
} from "./editing";
export {
  type SavedStamp,
  type SublessonVersionSummary,
  getSublessonVersions,
} from "./versions";
export { getStudents } from "./students";
export { getStudentDetail } from "./student-detail";
