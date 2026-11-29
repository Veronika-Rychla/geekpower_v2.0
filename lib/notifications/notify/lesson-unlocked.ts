import "server-only";

import { sql } from "@/app/database";
import { deliver } from "../deliver";

/** Tells a student about a lesson unlocked for them, if they can already open it. */
export async function notifyLessonUnlocked(
  studentGuid: string,
  lessonGuid: string,
) {
  const [lesson] = await sql`
    SELECT l.slug, l.title FROM content.lessons l
    JOIN content.courses c ON c.guid = l.course_guid
    WHERE l.guid = ${lessonGuid} AND NOT l.is_draft AND NOT c.is_draft
  `;
  if (!lesson) return;

  await deliver("lesson_unlocked", studentGuid, (t) => ({
    title: t.lesson_unlocked.title,
    body: lesson.title as string,
    url: `/lessons/${lesson.slug}`,
  }));
}
