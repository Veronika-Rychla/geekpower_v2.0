import "server-only";

import type { ContactFormInput } from "@/lib/contact";
import { dictionaryFor } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import { WEBSITE_EMAIL } from "../client";
import { appLink } from "../book-link";
import { accountSender, websiteSender } from "../senders";
import { localeOf, sendTextEmail } from "./send";

/**
 * A website contact message: to the inbox (veronika@) from info@, Reply-To the visitor, and
 * a "thanks, I got it" to the visitor from veronika@, in their language. Never throws.
 */
export async function sendContactEmails(
  input: ContactFormInput,
): Promise<void> {
  await Promise.all([toInbox(input), toVisitor(input)]);
}

async function toInbox({ name, email, message }: ContactFormInput) {
  if (!WEBSITE_EMAIL) return;
  const t = dictionaryFor(await localeOf(WEBSITE_EMAIL)).websiteEmail;
  await sendTextEmail(
    accountSender(email),
    WEBSITE_EMAIL,
    fill(t.contactSubject, { name }),
    [
      `${t.name}: ${name}\n${t.email}: ${email}`,
      message,
      `${t.openMessages}: ${appLink("/dashboard")}`,
    ],
  );
}

async function toVisitor({ name, email, message, locale }: ContactFormInput) {
  const t = dictionaryFor(locale);
  const e = t.websiteEmail;
  await sendTextEmail(websiteSender(), email, e.contactReceivedSubject, [
    fill(t.email.greeting, { name }),
    e.contactReceivedBody,
    t.bookingEmail.signature,
    `${e.contactReceivedCopy}\n${message}`,
  ]);
}
