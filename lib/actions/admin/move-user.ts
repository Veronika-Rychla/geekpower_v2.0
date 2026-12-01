"use server";

import { sql } from "@/app/database";
import { requireAdmin } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import {
  revalidateAdministration,
  requireOrganization,
} from "@/lib/actions/admin/shared";
import { protectedTeacherError } from "@/lib/actions/admin/protection";

/**
 * Moves a teacher or student to another org. A teacher's content stays with the old
 * org (it belongs to the org). A student's progress in the old org's lessons
 * (course and lesson unlocks, finished sections, quiz answers) is deleted with the move,
 * in the same transaction. A protected teacher can't leave the main org.
 */
export async function moveUserToOrganization(
  userGuidInput: string,
  organizationGuidInput: string,
): Promise<{ error: string } | { success: true }> {
  await requireAdmin();
  const userGuid = parseOrThrow(guidSchema, userGuidInput);
  const organizationGuid = parseOrThrow(guidSchema, organizationGuidInput);
  await requireOrganization(organizationGuid);

  const [user] = await sql`
    SELECT role, organization_guid FROM users WHERE guid = ${userGuid} AND role IN ('User', 'Teacher')
  `;
  if (!user) {
    throw new Error("Not found");
  }
  const blocked = await protectedTeacherError(userGuid, { organizationGuid });
  if (blocked) return { error: blocked };

  const oldOrg = user.organization_guid as string;
  if (oldOrg === organizationGuid) {
    return { success: true };
  }

  if (user.role === "User") {
    await sql.transaction([
      sql`
        DELETE FROM progress.interactions p
        USING content.sublessons s, content.lessons l
        WHERE p.user_guid = ${userGuid} AND s.guid = p.sublesson_guid
          AND l.guid = s.lesson_guid AND l.organization_guid = ${oldOrg}
      `,
      sql`
        DELETE FROM progress.sublessons p
        USING content.sublessons s, content.lessons l
        WHERE p.user_guid = ${userGuid} AND s.guid = p.sublesson_guid
          AND l.guid = s.lesson_guid AND l.organization_guid = ${oldOrg}
      `,
      sql`
        DELETE FROM progress.lessons p
        USING content.lessons l
        WHERE p.user_guid = ${userGuid} AND l.guid = p.lesson_guid AND l.organization_guid = ${oldOrg}
      `,
      sql`
        DELETE FROM progress.courses p
        USING content.courses c
        WHERE p.user_guid = ${userGuid} AND c.guid = p.course_guid AND c.organization_guid = ${oldOrg}
      `,
      sql`UPDATE users SET organization_guid = ${organizationGuid} WHERE guid = ${userGuid}`,
    ]);
  } else {
    await sql`UPDATE users SET organization_guid = ${organizationGuid} WHERE guid = ${userGuid}`;
  }

  revalidateAdministration();
  return { success: true };
}
