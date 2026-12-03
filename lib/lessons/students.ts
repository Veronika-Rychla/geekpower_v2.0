import "server-only";

import { and, asc, eq, isNotNull } from "drizzle-orm";
import type { StudentSummary } from "./types";
import { db } from "@/app/database";
import { users } from "@/lib/db/schema";
import {
  countCompletedSections,
  countPublished,
  countUnlockedLessons,
} from "./student-counts";

/** The org's students (role "User"), those without a password first, with unlocked-lesson (in unlocked courses) and completed-section counts over its published content. */
export async function getStudents(
  organizationGuid: string,
): Promise<StudentSummary[]> {
  const hasPassword = isNotNull(users.passwordHash).mapWith(Boolean);
  const [students, unlockedByUser, completedByUser, totals] = await Promise.all(
    [
      db
        .select({
          guid: users.guid,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          hasPassword,
        })
        .from(users)
        .where(
          and(
            eq(users.role, "User"),
            eq(users.organizationGuid, organizationGuid),
          ),
        )
        .orderBy(asc(hasPassword), asc(users.firstName), asc(users.lastName)),
      countUnlockedLessons(organizationGuid),
      countCompletedSections(organizationGuid),
      countPublished(organizationGuid),
    ],
  );

  return students.map((student) => ({
    ...student,
    unlockedLessonCount: unlockedByUser.get(student.guid) ?? 0,
    totalLessonCount: totals.lessons,
    completedSublessonCount: completedByUser.get(student.guid) ?? 0,
    totalSublessonCount: totals.sublessons,
  }));
}
