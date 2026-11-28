import { randomUUID } from "node:crypto";
import { sql } from "@/app/database";
import { sendSetPasswordEmail, setPasswordLink } from "@/lib/email";
import { getLocale } from "@/lib/dictionary";
import { getUserByEmail } from "@/lib/data";
import { errorMessages, parseForForm } from "@/lib/actions/input";
import {
  type AccountInput,
  userSchema,
} from "@/lib/actions/accounts/account-schema";
import { createPasswordResetToken } from "@/lib/actions/accounts/password-token";

/**
 * Creates a student or teacher account without a password in `organizationGuid` and
 * emails them a set-password link. The caller checks access and revalidates.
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

  const token = await createPasswordResetToken(guid);
  try {
    // The new user hasn't picked a language yet, so write in the one the sender uses.
    await sendSetPasswordEmail(
      data.email,
      data.firstName,
      token,
      await getLocale(),
      "invite",
    );
  } catch (error) {
    // Don't fail account creation over a flaky/unconfigured email provider — the
    // user record and a valid token both exist; log the link so it can be
    // shared manually while the issue is sorted out.
    console.error(`Failed to send set-password email to ${data.email}:`, error);
    console.error(`Set-password link: ${setPasswordLink(token)}`);
  }

  return { guid };
}
