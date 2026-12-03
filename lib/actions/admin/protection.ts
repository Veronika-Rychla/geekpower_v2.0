import { eq } from "drizzle-orm";
import { db } from "@/app/database";
import { organizations } from "@/lib/db/schema";
import { errorMessages } from "@/lib/actions/input";
import { isProtectedTeacher } from "@/lib/protected-teachers";

/**
 * The error to show when a change would move a protected teacher out of the main org
 * or deactivate them (see `lib/protected-teachers.ts`), else null. The form disables
 * those fields, so this only catches a stale or bypassed client.
 */
export async function protectedTeacherError(
  guid: string,
  change: { status?: string; organizationGuid?: string },
): Promise<string | null> {
  if (!isProtectedTeacher(guid)) return null;

  let allowed = change.status === undefined || change.status === "Active";
  if (allowed && change.organizationGuid !== undefined) {
    const [org] = await db
      .select({ isMain: organizations.isMain })
      .from(organizations)
      .where(eq(organizations.guid, change.organizationGuid));
    allowed = org?.isMain === true;
  }
  return allowed ? null : (await errorMessages()).protectedTeacher;
}
