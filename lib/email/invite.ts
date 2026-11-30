import "server-only";

import type { EmailText, InviteEmailDraft } from "@/lib/types";
import { dictionaryFor } from "@/lib/dictionary";
import { type Locale, fill } from "@/lib/i18n";
import { escapeHtml, textToHtml } from "./html";
import { sendComposedEmail } from "./send-composed";
import { setPasswordLink } from "./set-password";

/** The invite as it would go out unedited, signed by `senderName`. */
export function inviteEmailDraft(
  role: "Teacher" | "User",
  firstName: string,
  senderName: string,
  locale: Locale,
): InviteEmailDraft {
  const t = dictionaryFor(locale);
  const e = t.inviteEmail;
  const kind = role === "Teacher" ? "teacher" : "student";
  return {
    text: {
      subject: e[`${kind}Subject`],
      message: `${fill(t.email.greeting, { name: firstName })}\n\n${e[`${kind}Body`]}`,
      signature: fill(e.signature, { name: senderName }),
    },
    linkPreview: `${setPasswordLink("")}…`,
    expires: t.email.expires,
  };
}

/**
 * Sends `text` with the set-password link for `token`, or on its own when there's no
 * token because the sender left the link out. Throws if Resend rejects it.
 */
export async function sendInviteEmail(
  to: string,
  token: string | null,
  locale: Locale,
  text: EmailText,
): Promise<void> {
  if (!token) {
    await sendComposedEmail(to, text, { html: "", text: "" });
    return;
  }
  const { expires } = dictionaryFor(locale).email;
  const link = setPasswordLink(token);
  await sendComposedEmail(to, text, {
    html: [
      `<p><a href="${escapeHtml(link)}">${escapeHtml(link)}</a></p>`,
      textToHtml(expires),
    ].join("\n"),
    text: `${link}\n\n${expires}`,
  });
}
