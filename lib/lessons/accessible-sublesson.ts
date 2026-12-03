import "server-only";

import { and, eq, exists } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { AccessUser } from "./types";
import { db } from "@/app/database";
import {
  courseProgress,
  courses,
  lessonProgress,
  lessons,
  sublessons,
} from "@/lib/db/schema";
import { hasTeacherAccess } from "@/lib/utils";

export interface AccessibleSublesson {
  guid: string;
  slug: string;
  body: string;
  lessonSlug: string;
}

/** A section with its source, or null if it doesn't exist or this user can't access it. For server actions. */
export async function getAccessibleSublesson(
  user: AccessUser,
  sublessonGuid: string,
): Promise<AccessibleSublesson | null> {
  // progress.lessons and content.lessons share a name: alias them, or "lessons".guid is ambiguous.
  const unlockedLesson = alias(lessonProgress, "unlocked_lesson");
  const unlockedCourse = alias(courseProgress, "unlocked_course");
  const [row] = await db
    .select({
      guid: sublessons.guid,
      slug: sublessons.slug,
      body: sublessons.body,
      lessonSlug: lessons.slug,
    })
    .from(sublessons)
    .innerJoin(lessons, eq(lessons.guid, sublessons.lessonGuid))
    .innerJoin(courses, eq(courses.guid, lessons.courseGuid))
    .where(
      and(
        eq(sublessons.guid, sublessonGuid),
        eq(lessons.organizationGuid, user.organizationGuid),
        hasTeacherAccess(user.role)
          ? undefined
          : and(
              eq(sublessons.isDraft, false),
              eq(lessons.isDraft, false),
              eq(courses.isDraft, false),
              exists(
                db
                  .select()
                  .from(unlockedLesson)
                  .where(
                    and(
                      eq(unlockedLesson.userGuid, user.guid),
                      eq(unlockedLesson.lessonGuid, lessons.guid),
                    ),
                  ),
              ),
              exists(
                db
                  .select()
                  .from(unlockedCourse)
                  .where(
                    and(
                      eq(unlockedCourse.userGuid, user.guid),
                      eq(unlockedCourse.courseGuid, courses.guid),
                    ),
                  ),
              ),
            ),
      ),
    );
  return row ?? null;
}
