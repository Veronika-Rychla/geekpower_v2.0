import "server-only";

import { and, asc, eq, type Column } from "drizzle-orm";
import type { CourseRow, LessonRow, SublessonRow } from "../types";
import { db } from "@/app/database";
import { courses, lessons, sublessons } from "@/lib/db/schema";

/** The org's courses, lessons and sections (without their source), each in display order. */
export async function loadCatalogRows(
  organizationGuid: string,
  includeDrafts: boolean,
): Promise<[CourseRow[], LessonRow[], SublessonRow[]]> {
  const published = (column: Column) =>
    includeDrafts ? undefined : eq(column, false);
  return Promise.all([
    db
      .select({
        guid: courses.guid,
        slug: courses.slug,
        title: courses.title,
        description: courses.description,
        isDraft: courses.isDraft,
      })
      .from(courses)
      .where(
        and(
          eq(courses.organizationGuid, organizationGuid),
          published(courses.isDraft),
        ),
      )
      .orderBy(asc(courses.position)),
    db
      .select({
        guid: lessons.guid,
        courseGuid: lessons.courseGuid,
        slug: lessons.slug,
        title: lessons.title,
        isDraft: lessons.isDraft,
      })
      .from(lessons)
      .where(
        and(
          eq(lessons.organizationGuid, organizationGuid),
          published(lessons.isDraft),
        ),
      )
      .orderBy(asc(lessons.position)),
    db
      .select({
        guid: sublessons.guid,
        lessonGuid: sublessons.lessonGuid,
        slug: sublessons.slug,
        title: sublessons.title,
        isDraft: sublessons.isDraft,
      })
      .from(sublessons)
      .innerJoin(lessons, eq(lessons.guid, sublessons.lessonGuid))
      .where(
        and(
          eq(lessons.organizationGuid, organizationGuid),
          published(sublessons.isDraft),
        ),
      )
      .orderBy(asc(sublessons.position)),
  ]);
}
