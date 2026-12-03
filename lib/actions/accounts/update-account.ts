import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { users } from "@/lib/db/schema";
import { getUserByEmail } from "@/lib/data";
import { errorMessages, parseForForm } from "@/lib/actions/input";
import {
  type AccountInput,
  userSchema,
} from "@/lib/actions/accounts/account-schema";

/**
 * Updates name, email and status of a user with this `role`, limited to
 * `organizationGuid` unless it's null. Throws "Not found" when nothing matches.
 * `moveTo` (a teacher's org, picked by the Admin) is set in the same UPDATE, so the
 * edits and the move are saved together or not at all.
 */
export async function updateAccount(
  guid: string,
  input: AccountInput,
  role: "User" | "Teacher",
  organizationGuid: string | null,
  moveTo: string | null = null,
): Promise<{ error: string } | { success: true }> {
  const e = await errorMessages();
  const parsed = parseForForm(userSchema(e), input);
  if ("error" in parsed) return parsed;
  const data = parsed.data;

  const existing = await getUserByEmail(data.email);
  if (existing && existing.guid !== guid) {
    return { error: e.emailTaken };
  }

  const updated = await db
    .update(users)
    .set({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      status: data.status,
      ...(moveTo === null ? {} : { organizationGuid: moveTo }),
    })
    .where(
      and(
        eq(users.guid, guid),
        eq(users.role, role),
        organizationGuid === null
          ? undefined
          : eq(users.organizationGuid, organizationGuid),
      ),
    )
    .returning({ guid: users.guid });
  if (updated.length === 0) {
    throw new Error("Not found");
  }
  return { success: true };
}
