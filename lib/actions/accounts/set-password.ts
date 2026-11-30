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

  // Consuming the token in the same statement that checks it means it can only be used once.
  const [row] = await sql`
    DELETE FROM password_reset_tokens
    WHERE token = ${hashResetToken(token)} AND expires_at > now()
    RETURNING user_guid
  `;
  if (!row) {
    return { error: (await errorMessages()).linkExpired };
  }

  const passwordHash = await bcrypt.hash(password.data, 10);
  await sql`UPDATE users SET password_hash = ${passwordHash} WHERE guid = ${row.user_guid}`;

  return { success: true };
}
