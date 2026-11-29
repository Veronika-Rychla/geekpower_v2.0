"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { notifyLessonUnlocked } from "@/lib/notifications";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";

export async function unlockLesson(
  studentGuidInput: string,
  lessonGuidInput: string,
) {
  const teacher = await requireTeacher();
  const studentGuid = parseOrThrow(guidSchema, studentGuidInput);
  const lessonGuid = parseOrThrow(guidSchema, lessonGuidInput);

  // Both must be in the teacher's org.
  const [student] = await sql`
    SELECT 1 FROM users
    WHERE guid = ${studentGuid} AND role = 'User' AND organization_guid = ${teacher.organizationGuid}
  `;
  const [lesson] = await sql`
    SELECT 1 FROM content.lessons
    WHERE guid = ${lessonGuid} AND organization_guid = ${teacher.organizationGuid}
  `;
  if (!student || !lesson) {
    throw new Error("Not found");
  }

  const unlocked = await sql`
    INSERT INTO progress.lessons (user_guid, lesson_guid, unlocked_by, unlocked_at)
    VALUES (${studentGuid}, ${lessonGuid}, ${teacher.guid}, now())
    ON CONFLICT (user_guid, lesson_guid) DO NOTHING
    RETURNING 1
  `;
  // Nothing returned: it was unlocked already, and the student told then.
  if (unlocked.length > 0) {
    after(() => notifyLessonUnlocked(studentGuid, lessonGuid));
  }

  revalidatePath(`/students/${studentGuid}`);
}
