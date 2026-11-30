import "server-only";

import type { StudentCourseDetail } from "./types";
import { sql } from "@/app/database";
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
  const [student] = await sql`
    SELECT guid, first_name, last_name, email, status,
           password_hash IS NOT NULL AS has_password
    FROM users
    WHERE guid = ${studentGuid} AND role = 'User' AND organization_guid = ${organizationGuid}
  `;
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

  const row = student as {
    guid: string;
    first_name: string;
    last_name: string;
    email: string;
    status: "Active" | "Inactive";
    has_password: boolean;
  };
  return {
    student: {
      guid: row.guid,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      status: row.status,
      hasPassword: row.has_password,
    },
    courses,
  };
}
