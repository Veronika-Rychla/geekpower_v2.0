"use server";

import { sendEmail, setPasswordLink } from "@/lib/email";
import { getDictionary, getLocale } from "@/lib/dictionary";
import type { EmailText } from "@/lib/types";
import { emailTextSchema } from "@/lib/actions/email-text-schema";
import { findInvitee } from "@/lib/actions/accounts/invitee";
import { createPasswordResetToken } from "@/lib/actions/accounts/password-token";

/**
 * Emails a teacher or student without a password the sender's invite, with a fresh
 * set-password link unless the sender left it out. Sends before responding, so a failure
 * shows in the dialog.
 */
export async function sendInvite(
  guidInput: string,
  emailInput: EmailText,
): Promise<{ success: true } | { success: false; error: string }> {
  const invitee = await findInvitee(guidInput);
  const t = await getDictionary();
  if (!invitee) {
    return { success: false, error: t.invite.unavailable };
  }
  // Checked before the token, so a rejected text leaves earlier links working
  const email = emailTextSchema.safeParse(emailInput);
  if (!email.success) {
    return { success: false, error: t.emailDialog.invalid };
  }

  // Only for an email that carries it: a new token breaks the links sent earlier
  const token =
    email.data.includeAutomaticPart === false
      ? null
      : await createPasswordResetToken(invitee.guid);
  try {
    await sendEmail(
      invitee.role === "Teacher" ? "teacherInvite" : "studentInvite",
      {
        to: invitee.email,
        firstName: invitee.firstName,
        author: invitee.author,
        token,
        locale: await getLocale(),
      },
      { text: email.data },
    );
  } catch {
    // sendEmail logged the error. The token is valid either way; log the link so it can be shared manually
    // while a flaky or unconfigured email provider is sorted out.
    if (token) console.error(`Set-password link: ${setPasswordLink(token)}`);
    return { success: false, error: t.invite.sendFailed };
  }
  return { success: true };
}
