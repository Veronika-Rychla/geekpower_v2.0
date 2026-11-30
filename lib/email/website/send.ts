import "server-only";

import { sql } from "@/app/database";
import { hasLocale, type Locale, defaultLocale } from "@/lib/i18n";
import { resend, type Sender } from "../client";
import { textToHtml } from "../html";

/**
 * Sends plain text (a blank line between paragraphs, web addresses linked). Never throws:
 * these go out from `after()` once the visitor's request is saved, so a failure is only
 * logged (Netlify: the function logs of the deploy).
 */
export async function sendTextEmail(
  sender: Sender,
  to: string,
  subject: string,
  paragraphs: string[],
): Promise<void> {
  try {
    const text = paragraphs.filter(Boolean).join("\n\n");
    const { error } = await resend.emails.send({
      from: sender.from,
      replyTo: sender.replyTo,
      to,
      subject,
      html: textToHtml(text),
      text,
    });
    if (error) throw new Error(`${error.name}: ${error.message}`);
  } catch (error) {
    console.error(`[email] "${subject}" to ${to} failed:`, error);
  }
}

/** The language of the user with this address, else Czech (the inbox may not be a user). */
export async function localeOf(email: string): Promise<Locale> {
  const [row] = await sql`
    SELECT locale FROM users WHERE lower(email) = ${email.toLowerCase()} LIMIT 1
  `;
  return hasLocale(row?.locale) ? row.locale : defaultLocale;
}
