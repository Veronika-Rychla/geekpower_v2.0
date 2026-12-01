import { sql } from "@/app/database";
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
    const [org] = await sql`
      SELECT is_main FROM organizations WHERE guid = ${change.organizationGuid}
    `;
    allowed = org?.is_main === true;
  }
  return allowed ? null : (await errorMessages()).protectedTeacher;
}
