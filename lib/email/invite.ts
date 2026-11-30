import "server-only";

import type { EmailText, InviteEmailDraft } from "@/lib/types";
import { dictionaryFor } from "@/lib/dictionary";
import { type Locale, fill } from "@/lib/i18n";
import { FROM_EMAIL } from "./client";
import { escapeHtml, textToHtml } from "./html";
import { sendComposedEmail } from "./send-composed";
import { accountSender, teacherSender } from "./senders";
import { setPasswordLink } from "./set-password";

/** Who invites whom: `sender` is the signed-in teacher or Admin. */
export interface InviteParties {
  role: "Teacher" | "User";
  firstName: string;
  sender: { firstName: string; name: string; email: string };
}

/**
 * A teacher is invited from info@. A student is invited from the teacher who created them
 * when their address allows it (see `teacherSender`).
 */
function inviteSender({ role, sender }: InviteParties) {
  return role === "Teacher"
    ? { ...accountSender(), address: FROM_EMAIL, fallback: false }
    : teacherSender(sender);
}

/** The invite as it would go out unedited, signed by the sender. */
export function inviteEmailDraft(
  parties: InviteParties,
  locale: Locale,
): InviteEmailDraft {
  const t = dictionaryFor(locale);
  const e = t.inviteEmail;
  const kind = parties.role === "Teacher" ? "teacher" : "student";
  const { address, fallback } = inviteSender(parties);
  return {
    text: {
      subject: e[`${kind}Subject`],
      message: `${fill(t.email.greeting, { name: parties.firstName })}\n\n${e[`${kind}Body`]}`,
      signature: fill(e.signature, { name: parties.sender.firstName }),
    },
    linkPreview: `${setPasswordLink("")}…`,
    expires: t.email.expires,
    from: address,
    fromFallback: fallback,
  };
}

/**
 * Sends `text` with the set-password link for `token`, or on its own when there's no
 * token because the sender left the link out. Throws if Resend rejects it.
 */
export async function sendInviteEmail(
  to: string,
  parties: InviteParties,
  token: string | null,
  locale: Locale,
  text: EmailText,
): Promise<void> {
  const sender = inviteSender(parties);
  if (!token) {
    await sendComposedEmail(sender, to, text, { html: "", text: "" });
    return;
  }
  const { expires } = dictionaryFor(locale).email;
  const link = setPasswordLink(token);
  await sendComposedEmail(sender, to, text, {
    html: [
      `<p><a href="${escapeHtml(link)}">${escapeHtml(link)}</a></p>`,
      textToHtml(expires),
    ].join("\n"),
    text: `${link}\n\n${expires}`,
  });
}
