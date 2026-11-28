import { createHash, randomBytes } from "node:crypto";
import { sql } from "@/app/database";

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

  await sql.transaction([
    sql`DELETE FROM password_reset_tokens WHERE user_guid = ${userGuid} OR expires_at <= now()`,
    sql`
      INSERT INTO password_reset_tokens (token, user_guid, expires_at)
      VALUES (${hashResetToken(token)}, ${userGuid}, now() + make_interval(hours => ${RESET_TOKEN_TTL_HOURS}))
    `,
  ]);

  return token;
}
