import "server-only";

import type {
  CourseMeta,
  CourseRef,
  LessonMeta,
  LessonRow,
  SublessonMeta,
  SublessonRow,
} from "../types";
import { withDisplayTitles } from "./display-titles";
import { loadCatalogRows } from "./rows";

type Completion = Map<string, string | null>;

function toSublessons(
  rows: SublessonRow[],
  completion: Completion,
): SublessonMeta[] {
  return withDisplayTitles(rows).map((row) => ({
    guid: row.guid,
    slug: row.slug,
    title: row.title,
    displayTitle: row.displayTitle,
    isDraft: row.is_draft,
    completedAt: completion.get(row.guid) ?? null,
  }));
}

/** One course's lessons; their numbering starts at 01 in every course. */
function toLessons(
  course: CourseRef,
  rows: LessonRow[],
  sublessonRows: SublessonRow[],
  completion: Completion,
): LessonMeta[] {
  const own = rows.filter((row) => row.course_guid === course.guid);
  return withDisplayTitles(own).map((lesson) => ({
    course,
    guid: lesson.guid,
    slug: lesson.slug,
    title: lesson.title,
    displayTitle: lesson.displayTitle,
    isDraft: lesson.is_draft,
    sublessons: toSublessons(
      sublessonRows.filter((row) => row.lesson_guid === lesson.guid),
      completion,
    ),
  }));
}

/** The org's courses with their lessons and sections. Without drafts, a draft course is left out whole. */
export async function loadCatalog(
  organizationGuid: string,
  includeDrafts: boolean,
  completion: Completion,
): Promise<CourseMeta[]> {
  const [courseRows, lessonRows, sublessonRows] = await loadCatalogRows(
    organizationGuid,
    includeDrafts,
  );

  return courseRows.map((row) => {
    const course = { guid: row.guid, slug: row.slug, title: row.title };
    return {
      ...course,
      description: row.description,
      isDraft: row.is_draft,
      lessons: toLessons(course, lessonRows, sublessonRows, completion),
    };
  });
}
