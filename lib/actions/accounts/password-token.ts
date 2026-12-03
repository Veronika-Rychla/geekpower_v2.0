import { createHash, randomBytes } from "node:crypto";
import { eq, lte, or, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { passwordResetTokens } from "@/lib/db/schema";

const RESET_TOKEN_TTL_HOURS = 24;

/**
 * The DB keeps only a SHA-256 of each token, so a leaked table can't be used
 * to set anyone's password. The raw token exists only in the emailed link.
 */
export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Issues a fresh set-password token for a user, replacing any outstanding one. Returns the raw token. */
export async function createPasswordResetToken(
  userGuid: string,
): Promise<string> {
  const token = randomBytes(32).toString("hex");

  await db.batch([
    db
      .delete(passwordResetTokens)
      .where(
        or(
          eq(passwordResetTokens.userGuid, userGuid),
          lte(passwordResetTokens.expiresAt, sql`now()`),
        ),
      ),
    db.insert(passwordResetTokens).values({
      token: hashResetToken(token),
      userGuid,
      expiresAt: sql`now() + make_interval(hours => ${RESET_TOKEN_TTL_HOURS})`,
    }),
  ]);

  return token;
}
