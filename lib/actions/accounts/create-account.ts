import { randomUUID } from "node:crypto";
import { db } from "@/app/database";
import { users } from "@/lib/db/schema";
import { getUserByEmail } from "@/lib/data";
import { errorMessages, parseForForm } from "@/lib/actions/input";
import {
  type AccountInput,
  userSchema,
} from "@/lib/actions/accounts/account-schema";

/**
 * Creates a student or teacher account without a password in `organizationGuid`. Nothing
 * is emailed: the creator sends the invite next (`sendInvite`). The caller checks access
 * and revalidates.
 */
export async function createAccount(
  input: AccountInput,
  role: "User" | "Teacher",
  organizationGuid: string,
): Promise<{ error: string } | { guid: string }> {
  const e = await errorMessages();
  const parsed = parseForForm(userSchema(e), input);
  if ("error" in parsed) return parsed;
  const data = parsed.data;

  const existing = await getUserByEmail(data.email);
  if (existing) {
    return { error: e.emailTaken };
  }

  const guid = randomUUID();

  await db.insert(users).values({
    guid,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    role,
    status: data.status,
    passwordHash: null,
    organizationGuid,
  });

  return { guid };
}
