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
    isDraft: row.isDraft,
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
  const own = rows.filter((row) => row.courseGuid === course.guid);
  return withDisplayTitles(own).map((lesson) => ({
    course,
    guid: lesson.guid,
    slug: lesson.slug,
    title: lesson.title,
    displayTitle: lesson.displayTitle,
    isDraft: lesson.isDraft,
    sublessons: toSublessons(
      sublessonRows.filter((row) => row.lessonGuid === lesson.guid),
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
      isDraft: row.isDraft,
      lessons: toLessons(course, lessonRows, sublessonRows, completion),
    };
  });
}
