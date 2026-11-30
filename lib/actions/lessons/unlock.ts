"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { notifyLessonUnlocked } from "@/lib/notifications";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { requireStudentInOrganization } from "./unlock-shared";

/** Unlocks a course for a student, so the teacher can then unlock its lessons. */
export async function unlockCourse(
  studentGuidInput: string,
  courseGuidInput: string,
) {
  const teacher = await requireTeacher();
  const studentGuid = parseOrThrow(guidSchema, studentGuidInput);
  const courseGuid = parseOrThrow(guidSchema, courseGuidInput);
  await requireStudentInOrganization(studentGuid, teacher.organizationGuid);

  const [course] = await sql`
    SELECT 1 FROM content.courses
    WHERE guid = ${courseGuid} AND organization_guid = ${teacher.organizationGuid}
  `;
  if (!course) {
    throw new Error("Not found");
  }

  await sql`
    INSERT INTO progress.courses (user_guid, course_guid, unlocked_by, unlocked_at)
    VALUES (${studentGuid}, ${courseGuid}, ${teacher.guid}, now())
    ON CONFLICT (user_guid, course_guid) DO NOTHING
  `;

  revalidatePath(`/students/${studentGuid}`);
  revalidatePath("/students");
}

/** Unlocks a lesson for a student. Its course must be unlocked for them first. */
export async function unlockLesson(
  studentGuidInput: string,
  lessonGuidInput: string,
) {
  const teacher = await requireTeacher();
  const studentGuid = parseOrThrow(guidSchema, studentGuidInput);
  const lessonGuid = parseOrThrow(guidSchema, lessonGuidInput);
  await requireStudentInOrganization(studentGuid, teacher.organizationGuid);

  // In the teacher's org, in a course unlocked for the student.
  const [lesson] = await sql`
    SELECT 1 FROM content.lessons l
    JOIN progress.courses pc ON pc.course_guid = l.course_guid AND pc.user_guid = ${studentGuid}
    WHERE l.guid = ${lessonGuid} AND l.organization_guid = ${teacher.organizationGuid}
  `;
  if (!lesson) {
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
  revalidatePath("/students");
}
