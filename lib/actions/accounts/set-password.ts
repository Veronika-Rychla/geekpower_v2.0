"use server";

import { z } from "zod";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { passwordResetTokens, users } from "@/lib/db/schema";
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
  const consumed = db.$with("consumed").as(
    db
      .delete(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.token, hashResetToken(token)),
          gt(passwordResetTokens.expiresAt, sql`now()`),
        ),
      )
      .returning({ userGuid: passwordResetTokens.userGuid }),
  );
  const [row] = await db
    .with(consumed)
    .update(users)
    .set({ passwordHash })
    .from(consumed)
    .where(eq(users.guid, consumed.userGuid))
    .returning({ guid: users.guid });
  if (!row) {
    return { error: (await errorMessages()).linkExpired };
  }

  return { success: true };
}
