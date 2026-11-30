import "server-only";

import { sql } from "@/app/database";

/** Throws "Not found" unless the user is a student of this org. */
export async function requireStudentInOrganization(
  studentGuid: string,
  organizationGuid: string,
) {
  const [student] = await sql`
    SELECT 1 FROM users
    WHERE guid = ${studentGuid} AND role = 'User' AND organization_guid = ${organizationGuid}
  `;
  if (!student) {
    throw new Error("Not found");
  }
}
