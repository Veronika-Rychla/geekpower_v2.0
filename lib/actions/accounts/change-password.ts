"use server";

import bcrypt from "bcryptjs";
import { sql } from "@/app/database";
import { requireUser } from "@/lib/guards";
import { errorMessages, parseForForm } from "@/lib/actions/input";
import { newPasswordSchema } from "@/lib/actions/accounts/password-schema";

/** Changes the signed-in user's own password. Being signed in is proof enough. */
export async function changePassword(
  newInput: string,
): Promise<{ error: string } | { success: true }> {
  const user = await requireUser();
  const password = parseForForm(
    newPasswordSchema(await errorMessages()),
    newInput,
  );
  if ("error" in password) return password;

  const passwordHash = await bcrypt.hash(password.data, 10);
  await sql.transaction([
    sql`UPDATE users SET password_hash = ${passwordHash} WHERE guid = ${user.guid}`,
    // An emailed set-password link must not undo the change.
    sql`DELETE FROM password_reset_tokens WHERE user_guid = ${user.guid}`,
  ]);

  return { success: true };
}
