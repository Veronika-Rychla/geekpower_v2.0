"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { sendSetPasswordEmail } from "@/lib/email";
import { clientIpFromHeaders, createRateLimiter } from "@/lib/rate-limit";
import { getLocale } from "@/lib/dictionary";
import { hasLocale } from "@/lib/i18n";
import { getUserByEmail } from "@/lib/data";
import { createPasswordResetToken } from "@/lib/actions/accounts/password-token";

/** "Forgot password?" requests: a person needs a couple; more is someone spamming an inbox. */
const checkResetRateLimitByIp = createRateLimiter({
  limit: 10,
  windowSeconds: 3600,
});
const checkResetRateLimitByEmail = createRateLimiter({
  limit: 3,
  windowSeconds: 3600,
});

/**
 * "Forgot password?" flow. Always reports success, and does the lookup and
 * sending after the response, so neither the answer nor its timing reveals
 * which emails are registered.
 */
export async function requestPasswordReset(
  emailInput: string,
): Promise<{ success: true }> {
  const email = z.email().trim().toLowerCase().max(254).safeParse(emailInput);
  if (!email.success) return { success: true };

  const ip = clientIpFromHeaders(await headers());
  // Check both, so one doesn't skip counting the other.
  const byIp = checkResetRateLimitByIp(ip).allowed;
  const byEmail = checkResetRateLimitByEmail(email.data).allowed;
  if (!byIp || !byEmail) {
    console.warn(`Password reset rate-limited (ip ${ip}, email ${email.data})`);
    return { success: true };
  }

  const fallbackLocale = await getLocale();
  after(async () => {
    const user = await getUserByEmail(email.data);
    // Inactive users can't log in, so a new password would be no use to them.
    if (!user || user.status !== "Active") return;

    const token = await createPasswordResetToken(user.guid);
    try {
      await sendSetPasswordEmail(
        user.email,
        user.first_name,
        token,
        hasLocale(user.locale) ? user.locale : fallbackLocale,
        "reset",
      );
    } catch (error) {
      console.error(
        `Failed to send password reset email to ${user.email}:`,
        error,
      );
    }
  });

  return { success: true };
}
