/*
 * Lessons and their sections (sublessons) live in content.lessons and
 * content.sublessons, ordered by `position`. Drafts are visible to teachers
 * only; students see published sections of published lessons they've been
 * unlocked.
 *
 * Every query is scoped to one org (`organizationGuid`): lessons carry it,
 * sections are scoped through their lesson.
 */

export type {
  SublessonMeta,
  LessonMeta,
  StudentSummary,
  StudentLessonDetail,
} from "./types";
export { getInteractions } from "./progress";
export {
  getLessons,
  getLesson,
  getSublessonBody,
  type AccessibleSublesson,
  getAccessibleSublesson,
} from "./access";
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
