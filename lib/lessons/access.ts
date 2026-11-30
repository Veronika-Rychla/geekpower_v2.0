import "server-only";

import type { AccessUser, LessonMeta } from "./types";
import { hasTeacherAccess } from "@/lib/utils";
import { getCourses } from "./courses";
import { sql } from "@/app/database";

/** Every lesson this user can see (see `getCourses`), in course order. */
export async function getLessons(user: AccessUser): Promise<LessonMeta[]> {
  return (await getCourses(user)).flatMap((course) => course.lessons);
}

/** A single lesson, or null if it doesn't exist or this user can't access it. */
export async function getLesson(
  user: AccessUser,
  lessonSlug: string,
): Promise<LessonMeta | null> {
  const lessons = await getLessons(user);
  return lessons.find((lesson) => lesson.slug === lessonSlug) ?? null;
}

/** A section's MDX source, if it's in this org. Check the user's access first (e.g. via `getLesson`). */
export async function getSublessonBody(
  organizationGuid: string,
  sublessonGuid: string,
): Promise<string | null> {
  const [row] = await sql`
    SELECT s.body FROM content.sublessons s
    JOIN content.lessons l ON l.guid = s.lesson_guid
    WHERE s.guid = ${sublessonGuid} AND l.organization_guid = ${organizationGuid}
  `;
  return row ? (row.body as string) : null;
}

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
  const isTeacher = hasTeacherAccess(user.role);
  const [row] = await sql`
    SELECT s.guid, s.slug, s.body, l.slug AS lesson_slug
    FROM content.sublessons s
    JOIN content.lessons l ON l.guid = s.lesson_guid
    JOIN content.courses c ON c.guid = l.course_guid
    WHERE s.guid = ${sublessonGuid}
      AND l.organization_guid = ${user.organizationGuid}
      AND (
        ${isTeacher}
        OR (
          NOT s.is_draft AND NOT l.is_draft AND NOT c.is_draft
          AND EXISTS (SELECT 1 FROM progress.lessons p WHERE p.user_guid = ${user.guid} AND p.lesson_guid = l.guid)
          AND EXISTS (SELECT 1 FROM progress.courses p WHERE p.user_guid = ${user.guid} AND p.course_guid = c.guid)
        )
      )
  `;
  if (!row) {
    return null;
  }
  return {
    guid: row.guid as string,
    slug: row.slug as string,
    body: row.body as string,
    lessonSlug: row.lesson_slug as string,
  };
}
