import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/app/database";
import {
  courseProgress,
  courses,
  interactions,
  lessonProgress,
  lessons,
  sublessonProgress,
  sublessons,
} from "@/lib/db/schema";

// In each DELETE, the subquery's content table shadows the progress table of the same
// name, so its columns are the content table's, as intended.

/** Deletes a student's progress in an org's lessons: quiz answers, finished sections, unlocks. */
export function deleteProgress(userGuid: string, organizationGuid: string) {
  const sectionsInOrg = db
    .select({ guid: sublessons.guid })
    .from(sublessons)
    .innerJoin(lessons, eq(lessons.guid, sublessons.lessonGuid))
    .where(eq(lessons.organizationGuid, organizationGuid));
  const lessonsInOrg = db
    .select({ guid: lessons.guid })
    .from(lessons)
    .where(eq(lessons.organizationGuid, organizationGuid));
  const coursesInOrg = db
    .select({ guid: courses.guid })
    .from(courses)
    .where(eq(courses.organizationGuid, organizationGuid));
  return [
    db
      .delete(interactions)
      .where(
        and(
          eq(interactions.userGuid, userGuid),
          inArray(interactions.sublessonGuid, sectionsInOrg),
        ),
      ),
    db
      .delete(sublessonProgress)
      .where(
        and(
          eq(sublessonProgress.userGuid, userGuid),
          inArray(sublessonProgress.sublessonGuid, sectionsInOrg),
        ),
      ),
    db
      .delete(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userGuid, userGuid),
          inArray(lessonProgress.lessonGuid, lessonsInOrg),
        ),
      ),
    db
      .delete(courseProgress)
      .where(
        and(
          eq(courseProgress.userGuid, userGuid),
          inArray(courseProgress.courseGuid, coursesInOrg),
        ),
      ),
  ] as const;
}
