"use server";

import { z } from "zod";
import { sql } from "@/app/database";
import bcrypt from "bcryptjs";
import { errorMessages, parseOrThrow, parseForForm } from "@/lib/actions/input";
import { newPasswordSchema } from "@/lib/actions/accounts/password-schema";
import { hashResetToken } from "@/lib/actions/accounts/password-token";

export async function setPassword(
  tokenInput: string,
  passwordInput: string,
): Promise<{ error: string } | { success: true }> {
  const token = parseOrThrow(z.string().max(128), tokenInput);
  const password = parseForForm(
    newPasswordSchema(await errorMessages()),
    passwordInput,
  );
  if ("error" in password) return password;

  // Hashing first lets one statement check the token, consume it and save the password:
  // the token can only be used once, and a failure can't consume it without a new password.
  const passwordHash = await bcrypt.hash(password.data, 10);
  const [row] = await sql`
    WITH token AS (
      DELETE FROM password_reset_tokens
      WHERE token = ${hashResetToken(token)} AND expires_at > now()
      RETURNING user_guid
    )
    UPDATE users SET password_hash = ${passwordHash}
    FROM token WHERE users.guid = token.user_guid
    RETURNING users.guid
  `;
  if (!row) {
    return { error: (await errorMessages()).linkExpired };
  }

  return { success: true };
}
