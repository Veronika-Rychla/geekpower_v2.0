import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { courses, lessons } from "@/lib/db/schema";
import { deliver } from "../deliver";

/** Tells a student about a lesson unlocked for them, if they can already open it. */
export async function notifyLessonUnlocked(
  studentGuid: string,
  lessonGuid: string,
) {
  const [lesson] = await db
    .select({ slug: lessons.slug, title: lessons.title })
    .from(lessons)
    .innerJoin(courses, eq(courses.guid, lessons.courseGuid))
    .where(
      and(
        eq(lessons.guid, lessonGuid),
        eq(lessons.isDraft, false),
        eq(courses.isDraft, false),
      ),
    );
  if (!lesson) return;

  await deliver("lesson_unlocked", studentGuid, (t) => ({
    title: t.lesson_unlocked.title,
    body: lesson.title,
    url: `/lessons/${lesson.slug}`,
  }));
}
