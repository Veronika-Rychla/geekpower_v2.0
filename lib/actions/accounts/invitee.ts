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
           s.first_name AS sender_first_name, s.last_name AS sender_last_name,
           s.email AS sender_email
    FROM users u
    JOIN users s ON s.guid = ${sender.guid}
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
    sender: {
      firstName: row.sender_first_name as string,
      name: `${row.sender_first_name} ${row.sender_last_name}`,
      email: row.sender_email as string,
    },
  };
}
