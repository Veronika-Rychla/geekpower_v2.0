"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/app/database";
import { passwordResetTokens, users } from "@/lib/db/schema";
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

  const [row] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.guid, user.guid));
  const matches =
    !!row?.passwordHash && (await bcrypt.compare(current, row.passwordHash));
  if (!matches) {
    return { error: e.currentPasswordWrong, field: "currentPassword" };
  }

  const passwordHash = await bcrypt.hash(password.data, 10);
  await db.batch([
    db.update(users).set({ passwordHash }).where(eq(users.guid, user.guid)),
    // An emailed set-password link must not undo the change.
    db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.userGuid, user.guid)),
  ]);

  return { success: true };
}
