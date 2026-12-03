"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import {
  courseProgress,
  courses,
  lessonProgress,
  lessons,
} from "@/lib/db/schema";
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

  const [course] = await db
    .select({ guid: courses.guid })
    .from(courses)
    .where(
      and(
        eq(courses.guid, courseGuid),
        eq(courses.organizationGuid, teacher.organizationGuid),
      ),
    );
  if (!course) {
    throw new Error("Not found");
  }

  await db
    .insert(courseProgress)
    .values({ userGuid: studentGuid, courseGuid, unlockedBy: teacher.guid })
    .onConflictDoNothing();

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
  const [lesson] = await db
    .select({ guid: lessons.guid })
    .from(lessons)
    .innerJoin(
      courseProgress,
      and(
        eq(courseProgress.courseGuid, lessons.courseGuid),
        eq(courseProgress.userGuid, studentGuid),
      ),
    )
    .where(
      and(
        eq(lessons.guid, lessonGuid),
        eq(lessons.organizationGuid, teacher.organizationGuid),
      ),
    );
  if (!lesson) {
    throw new Error("Not found");
  }

  const unlocked = await db
    .insert(lessonProgress)
    .values({ userGuid: studentGuid, lessonGuid, unlockedBy: teacher.guid })
    .onConflictDoNothing()
    .returning({ lessonGuid: lessonProgress.lessonGuid });
  // Nothing returned: it was unlocked already, and the student told then.
  if (unlocked.length > 0) {
    after(() => notifyLessonUnlocked(studentGuid, lessonGuid));
  }

  revalidatePath(`/students/${studentGuid}`);
  revalidatePath("/students");
}
