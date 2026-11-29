import "server-only";

import type { StudentCourseDetail } from "./types";
import { sql } from "@/app/database";
import { getUnlockedLessons, getSublessonCompletion } from "./progress";
import { loadCatalog } from "./catalog";

/** One of the org's students, with every published lesson (locked and unlocked) by course, for the student detail page. */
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
  };
  courses: StudentCourseDetail[];
} | null> {
  const [student] = await sql`
    SELECT guid, first_name, last_name, email, status FROM users
    WHERE guid = ${studentGuid} AND role = 'User' AND organization_guid = ${organizationGuid}
  `;
  if (!student) {
    return null;
  }

  const [unlocked, completion] = await Promise.all([
    getUnlockedLessons(studentGuid),
    getSublessonCompletion(studentGuid),
  ]);
  const courses = (await loadCatalog(organizationGuid, false, completion))
    .filter((course) => course.lessons.length > 0)
    .map((course) => ({
      ...course,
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
  };
  return {
    student: {
      guid: row.guid,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      status: row.status,
    },
    courses,
  };
}
