import "server-only";

import { cache } from "react";
import type { AccessUser, CourseMeta } from "./types";
import { hasTeacherAccess } from "@/lib/utils";
import { loadCatalog } from "./catalog";
import {
  getSublessonCompletion,
  getUnlockedCourses,
  getUnlockedLessons,
} from "./progress";

/**
 * Courses visible to this user, with their visible lessons. Teachers get all of
 * them (drafts and empty courses included); students get published courses with
 * the published lessons they've unlocked, in courses unlocked for them, leaving
 * out courses with none. Cached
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

    const [unlockedCourses, unlocked, completion] = await Promise.all([
      getUnlockedCourses(user.guid),
      getUnlockedLessons(user.guid),
      getSublessonCompletion(user.guid),
    ]);
    const courses = await loadCatalog(user.organizationGuid, false, completion);
    return courses
      .filter((course) => unlockedCourses.has(course.guid))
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
