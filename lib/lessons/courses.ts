import "server-only";

import { cache } from "react";
import type { AccessUser, CourseMeta } from "./types";
import { hasTeacherAccess } from "@/lib/utils";
import { loadCatalog } from "./catalog";
import { getSublessonCompletion, getUnlockedLessons } from "./progress";

/**
 * Courses visible to this user, with their visible lessons. Teachers get all of
 * them (drafts and empty courses included); students get published courses with
 * the published lessons they've unlocked, leaving out courses with none. Cached
 * per request; pass the object from `getCurrentUser()` so callers share the entry.
 */
export const getCourses = cache(
  async (user: AccessUser): Promise<CourseMeta[]> => {
    if (hasTeacherAccess(user.role)) {
      return loadCatalog(
        user.organizationGuid,
        true,
        await getSublessonCompletion(user.guid),
      );
    }

    const [unlocked, completion] = await Promise.all([
      getUnlockedLessons(user.guid),
      getSublessonCompletion(user.guid),
    ]);
    const courses = await loadCatalog(user.organizationGuid, false, completion);
    return courses
      .map((course) => ({
        ...course,
        lessons: course.lessons.filter((lesson) => unlocked.has(lesson.guid)),
      }))
      .filter((course) => course.lessons.length > 0);
  },
);

/** A single course, or null if it doesn't exist or this user can't access it. */
export async function getCourse(
  user: AccessUser,
  courseSlug: string,
): Promise<CourseMeta | null> {
  const courses = await getCourses(user);
  return courses.find((course) => course.slug === courseSlug) ?? null;
}
