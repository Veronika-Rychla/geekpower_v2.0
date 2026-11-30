"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { sql } from "@/app/database";
import { requireUser } from "@/lib/guards";
import { errorMessages, parseForForm, parseOrThrow } from "@/lib/actions/input";
import { PASSWORD_MAX_LENGTH } from "@/lib/actions/constants";
import { newPasswordSchema } from "@/lib/actions/accounts/password-schema";

type ChangePasswordResult =
  { error: string; field?: "currentPassword" } | { success: true };

/** Changes the signed-in user's own password, once they've proved they know the current one. */
export async function changePassword(
  currentInput: string,
  newInput: string,
): Promise<ChangePasswordResult> {
  const user = await requireUser();
  const current = parseOrThrow(
    z.string().min(1).max(PASSWORD_MAX_LENGTH),
    currentInput,
  );
  const e = await errorMessages();
  const password = parseForForm(newPasswordSchema(e), newInput);
  if ("error" in password) return password;

  const [row] = (await sql`
    SELECT password_hash FROM users WHERE guid = ${user.guid}
  `) as { password_hash: string | null }[];
  const matches =
    !!row?.password_hash && (await bcrypt.compare(current, row.password_hash));
  if (!matches) {
    return { error: e.currentPasswordWrong, field: "currentPassword" };
  }

  const passwordHash = await bcrypt.hash(password.data, 10);
  await sql.transaction([
    sql`UPDATE users SET password_hash = ${passwordHash} WHERE guid = ${user.guid}`,
    // An emailed set-password link must not undo the change.
    sql`DELETE FROM password_reset_tokens WHERE user_guid = ${user.guid}`,
  ]);

  return { success: true };
}
