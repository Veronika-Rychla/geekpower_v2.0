import { sql } from "@/app/database";
import { requireTeacher } from "@/lib/guards";
import { guidSchema, parseOrThrow } from "@/lib/actions/input";
import { hasAdminAccess } from "@/lib/utils";

/**
 * The account the signed-in user may invite: a student of their org, or (Admin only) a
 * teacher of any org. Null once it has a password, so an invite can't reset one.
 */
export async function findInvitee(guidInput: string) {
  const sender = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  const [row] = await sql`
    SELECT u.guid, u.first_name, u.email, u.role,
           (SELECT first_name FROM users WHERE guid = ${sender.guid}) AS sender_name
    FROM users u
    WHERE u.guid = ${guid} AND u.password_hash IS NULL
      AND (
        (u.role = 'User' AND u.organization_guid = ${sender.organizationGuid})
        OR (u.role = 'Teacher' AND ${hasAdminAccess(sender.role)}::boolean)
      )
  `;
  if (!row) return null;

  return {
    guid: row.guid as string,
    firstName: row.first_name as string,
    email: row.email as string,
    role: row.role as "Teacher" | "User",
    senderName: row.sender_name as string,
  };
}
