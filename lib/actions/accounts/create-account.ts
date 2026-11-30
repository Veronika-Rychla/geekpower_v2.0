import { randomUUID } from "node:crypto";
import { sql } from "@/app/database";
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

  await sql`
    INSERT INTO users (guid, first_name, last_name, email, role, status, password_hash, organization_guid)
    VALUES (${guid}, ${data.firstName}, ${data.lastName}, ${data.email}, ${role}, ${data.status}, NULL, ${organizationGuid})
  `;

  return { guid };
}
