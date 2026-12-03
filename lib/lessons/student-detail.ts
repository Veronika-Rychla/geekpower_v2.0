import "server-only";

import type { StudentCourseDetail } from "./types";
import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "@/app/database";
import { users } from "@/lib/db/schema";
import {
  getUnlockedCourses,
  getUnlockedLessons,
  getSublessonCompletion,
} from "./progress";
import { loadCatalog } from "./catalog";

/** One of the org's students, with every published lesson (locked and unlocked) by course, and which courses are unlocked, for the student detail page. */
export async function getStudentDetail(
  organizationGuid: string,
  studentGuid: string,
): Promise<{
  student: {
    guid: string;
    firstName: string;
    lastName: string;
    email: string;
    status: "Active" | "Inactive";
    /** False until they set one through their invite (or "Forgot password?"). */
    hasPassword: boolean;
  };
  courses: StudentCourseDetail[];
} | null> {
  const [student] = await db
    .select({
      guid: users.guid,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
      status: users.status,
      hasPassword: isNotNull(users.passwordHash).mapWith(Boolean),
    })
    .from(users)
    .where(
      and(
        eq(users.guid, studentGuid),
        eq(users.role, "User"),
        eq(users.organizationGuid, organizationGuid),
      ),
    );
  if (!student) {
    return null;
  }

  const [unlockedCourses, unlocked, completion] = await Promise.all([
    getUnlockedCourses(studentGuid),
    getUnlockedLessons(studentGuid),
    getSublessonCompletion(studentGuid),
  ]);
  const courses = (await loadCatalog(organizationGuid, false, completion))
    .filter((course) => course.lessons.length > 0)
    .map((course) => ({
      ...course,
      unlocked: unlockedCourses.has(course.guid),
      unlockedAt: unlockedCourses.get(course.guid) ?? null,
      lessons: course.lessons.map((lesson) => ({
        ...lesson,
        unlocked: unlocked.has(lesson.guid),
        unlockedAt: unlocked.get(lesson.guid) ?? null,
      })),
    }));

  return {
    student: { ...student, status: student.status as "Active" | "Inactive" },
    courses,
  };
}
