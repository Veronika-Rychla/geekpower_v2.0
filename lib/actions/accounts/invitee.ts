import { and, eq, isNull, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/app/database";
import { users } from "@/lib/db/schema";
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

  const author = alias(users, "author");
  const [row] = await db
    .select({
      guid: users.guid,
      firstName: users.firstName,
      email: users.email,
      role: users.role,
      author: {
        firstName: author.firstName,
        lastName: author.lastName,
        email: author.email,
      },
    })
    .from(users)
    .innerJoin(author, eq(author.guid, sender.guid))
    .where(
      and(
        eq(users.guid, guid),
        isNull(users.passwordHash),
        or(
          and(
            eq(users.role, "User"),
            eq(users.organizationGuid, sender.organizationGuid),
          ),
          hasAdminAccess(sender.role) ? eq(users.role, "Teacher") : undefined,
        ),
      ),
    );
  if (!row) return null;

  return {
    guid: row.guid,
    firstName: row.firstName,
    email: row.email,
    role: row.role as "Teacher" | "User",
    author: {
      firstName: row.author.firstName,
      name: `${row.author.firstName} ${row.author.lastName}`,
      email: row.author.email,
    },
  };
}
