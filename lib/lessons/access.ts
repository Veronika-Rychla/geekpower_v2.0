import "server-only";

import type { AccessUser, LessonMeta } from "./types";
import { getCourses } from "./courses";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { lessons, sublessons } from "@/lib/db/schema";

/** Every lesson this user can see (see `getCourses`), in course order. */
export async function getLessons(user: AccessUser): Promise<LessonMeta[]> {
  return (await getCourses(user)).flatMap((course) => course.lessons);
}

/** A single lesson, or null if it doesn't exist or this user can't access it. */
export async function getLesson(
  user: AccessUser,
  lessonSlug: string,
): Promise<LessonMeta | null> {
  const visible = await getLessons(user);
  return visible.find((lesson) => lesson.slug === lessonSlug) ?? null;
}

/** A section's MDX source, if it's in this org. Check the user's access first (e.g. via `getLesson`). */
export async function getSublessonBody(
  organizationGuid: string,
  sublessonGuid: string,
): Promise<string | null> {
  const [row] = await db
    .select({ body: sublessons.body })
    .from(sublessons)
    .innerJoin(lessons, eq(lessons.guid, sublessons.lessonGuid))
    .where(
      and(
        eq(sublessons.guid, sublessonGuid),
        eq(lessons.organizationGuid, organizationGuid),
      ),
    );
  return row?.body ?? null;
}
