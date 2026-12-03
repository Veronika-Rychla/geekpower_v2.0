import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { users } from "@/lib/db/schema";

/** Throws "Not found" unless the user is a student of this org. */
export async function requireStudentInOrganization(
  studentGuid: string,
  organizationGuid: string,
) {
  const [student] = await db
    .select({ guid: users.guid })
    .from(users)
    .where(
      and(
        eq(users.guid, studentGuid),
        eq(users.role, "User"),
        eq(users.organizationGuid, organizationGuid),
      ),
    );
  if (!student) {
    throw new Error("Not found");
  }
}
