import "server-only";

import type { StudentSummary } from "./types";
import { sql } from "@/app/database";

/** The org's students (role "User"), those without a password first, with unlocked-lesson (in unlocked courses) and completed-section counts over its published content. */
export async function getStudents(
  organizationGuid: string,
): Promise<StudentSummary[]> {
  const [users, unlockedRows, completedRows, [totals]] = await Promise.all([
    sql`
      SELECT guid, first_name, last_name, email, password_hash IS NOT NULL AS has_password FROM users
      WHERE role = 'User' AND organization_guid = ${organizationGuid}
      ORDER BY has_password, first_name, last_name
    `,
    sql`
      SELECT p.user_guid, COUNT(*)::int AS count
      FROM progress.lessons p
      JOIN content.lessons l ON l.guid = p.lesson_guid AND NOT l.is_draft
      JOIN content.courses c ON c.guid = l.course_guid AND NOT c.is_draft
      JOIN progress.courses pc ON pc.user_guid = p.user_guid AND pc.course_guid = c.guid
      WHERE l.organization_guid = ${organizationGuid}
      GROUP BY p.user_guid
    `,
    sql`
      SELECT p.user_guid, COUNT(*)::int AS count
      FROM progress.sublessons p
      JOIN content.sublessons s ON s.guid = p.sublesson_guid AND NOT s.is_draft
      JOIN content.lessons l ON l.guid = s.lesson_guid AND NOT l.is_draft
      JOIN content.courses c ON c.guid = l.course_guid AND NOT c.is_draft
      WHERE l.organization_guid = ${organizationGuid}
      GROUP BY p.user_guid
    `,
    sql`
      SELECT
        (SELECT COUNT(*)::int FROM content.lessons l
           JOIN content.courses c ON c.guid = l.course_guid AND NOT c.is_draft
           WHERE NOT l.is_draft AND l.organization_guid = ${organizationGuid}) AS lessons,
        (SELECT COUNT(*)::int FROM content.sublessons s
           JOIN content.lessons l ON l.guid = s.lesson_guid
           JOIN content.courses c ON c.guid = l.course_guid AND NOT c.is_draft
           WHERE NOT s.is_draft AND NOT l.is_draft AND l.organization_guid = ${organizationGuid}) AS sublessons
    `,
  ]);

  const unlockedByUser = new Map(
    unlockedRows.map((row) => [row.user_guid as string, row.count as number]),
  );
  const completedByUser = new Map(
    completedRows.map((row) => [row.user_guid as string, row.count as number]),
  );

  return (
    users as {
      guid: string;
      first_name: string;
      last_name: string;
      email: string;
      has_password: boolean;
    }[]
  ).map((student) => ({
    guid: student.guid,
    firstName: student.first_name,
    lastName: student.last_name,
    email: student.email,
    hasPassword: student.has_password,
    unlockedLessonCount: unlockedByUser.get(student.guid) ?? 0,
    totalLessonCount: totals.lessons as number,
    completedSublessonCount: completedByUser.get(student.guid) ?? 0,
    totalSublessonCount: totals.sublessons as number,
  }));
}
