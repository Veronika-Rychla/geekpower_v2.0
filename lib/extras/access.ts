import "server-only";

import { sql } from "@/app/database";
import type { AccessUser } from "@/lib/lessons/types";
import { hasTeacherAccess } from "@/lib/utils";

/**
 * A section's MDX source, or null if this user can't read it: it must be in
 * their org and, for students, published along with its Extra.
 */
export async function getExtraSectionBody(
  user: AccessUser,
  sectionGuid: string,
): Promise<string | null> {
  const isTeacher = hasTeacherAccess(user.role);
  const [row] = await sql`
    SELECT s.body FROM content.extra_sections s
    JOIN content.extras e ON e.guid = s.extra_guid
    WHERE s.guid = ${sectionGuid}
      AND e.organization_guid = ${user.organizationGuid}
      AND (${isTeacher} OR (NOT s.is_draft AND NOT e.is_draft))
  `;
  return row ? (row.body as string) : null;
}
