import "server-only";

import { and, count, eq, type Column } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/app/database";
import {
  courseProgress,
  courses,
  lessonProgress,
  lessons,
  sublessonProgress,
  sublessons,
} from "@/lib/db/schema";

// progress.* and content.* tables share names: alias the progress ones in a join of both.
const unlockedLesson = alias(lessonProgress, "unlocked_lesson");
const unlockedCourse = alias(courseProgress, "unlocked_course");
const completed = alias(sublessonProgress, "completed");

/** Joins `courses` to `lessons`, only published courses. */
const publishedCourse = and(
  eq(courses.guid, lessons.courseGuid),
  eq(courses.isDraft, false),
);

/** Joins `lessons` on the lesson `guid` points at, only published lessons. */
const publishedLesson = (guid: Column) =>
  and(eq(lessons.guid, guid), eq(lessons.isDraft, false));

/** Per student of the org: published lessons unlocked for them, in courses unlocked for them. */
export async function countUnlockedLessons(organizationGuid: string) {
  const rows = await db
    .select({ userGuid: unlockedLesson.userGuid, count: count() })
    .from(unlockedLesson)
    .innerJoin(lessons, publishedLesson(unlockedLesson.lessonGuid))
    .innerJoin(courses, publishedCourse)
    .innerJoin(
      unlockedCourse,
      and(
        eq(unlockedCourse.userGuid, unlockedLesson.userGuid),
        eq(unlockedCourse.courseGuid, courses.guid),
      ),
    )
    .where(eq(lessons.organizationGuid, organizationGuid))
    .groupBy(unlockedLesson.userGuid);
  return new Map(rows.map((row) => [row.userGuid, row.count]));
}

/** Per student of the org: published sections they finished. */
export async function countCompletedSections(organizationGuid: string) {
  const rows = await db
    .select({ userGuid: completed.userGuid, count: count() })
    .from(completed)
    .innerJoin(
      sublessons,
      and(
        eq(sublessons.guid, completed.sublessonGuid),
        eq(sublessons.isDraft, false),
      ),
    )
    .innerJoin(lessons, publishedLesson(sublessons.lessonGuid))
    .innerJoin(courses, publishedCourse)
    .where(eq(lessons.organizationGuid, organizationGuid))
    .groupBy(completed.userGuid);
  return new Map(rows.map((row) => [row.userGuid, row.count]));
}

/** The org's published lessons and sections (in published courses). */
export async function countPublished(organizationGuid: string) {
  const inOrg = eq(lessons.organizationGuid, organizationGuid);
  const [[lessonTotal], [sectionTotal]] = await Promise.all([
    db
      .select({ count: count() })
      .from(lessons)
      .innerJoin(courses, publishedCourse)
      .where(and(eq(lessons.isDraft, false), inOrg)),
    db
      .select({ count: count() })
      .from(sublessons)
      .innerJoin(lessons, publishedLesson(sublessons.lessonGuid))
      .innerJoin(courses, publishedCourse)
      .where(and(eq(sublessons.isDraft, false), inOrg)),
  ]);
  return { lessons: lessonTotal.count, sublessons: sectionTotal.count };
}
