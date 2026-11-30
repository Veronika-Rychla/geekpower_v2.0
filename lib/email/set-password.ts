import "server-only";

import { type Locale, fill } from "@/lib/i18n";
import { dictionaryFor } from "@/lib/dictionary";
import { resend, FROM_EMAIL } from "./client";
import { escapeHtml } from "./html";

const APP_URL = process.env.APP_URL ?? "http://localhost:3000";

export function setPasswordLink(token: string): string {
  return `${APP_URL}/set-password?token=${encodeURIComponent(token)}`;
}

/**
 * The "Forgot password?" email: a set-password link in the recipient's language.
 * Throws if Resend rejects it.
 */
export async function sendPasswordResetEmail(
  to: string,
  firstName: string,
  token: string,
  locale: Locale,
): Promise<void> {
  const t = dictionaryFor(locale).email;
  const link = setPasswordLink(token);
  const paragraphs = [
    fill(t.greeting, { name: firstName }),
    t.resetPasswordBody,
  ];
  const footer = [t.expires, t.notRequested];

  const { error } = await resend.emails.send({
    from: FROM_EMAIL,
    to,
    subject: t.resetPasswordSubject,
    html: [
      ...paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`),
      `<p><a href="${escapeHtml(link)}">${escapeHtml(link)}</a></p>`,
      ...footer.map((p) => `<p>${escapeHtml(p)}</p>`),
    ].join("\n"),
    text: [...paragraphs, link, ...footer].join("\n\n"),
  });

  if (error) {
    throw new Error(`${error.name}: ${error.message}`);
  }
}
