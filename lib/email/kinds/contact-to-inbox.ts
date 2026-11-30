import "server-only";

import type { ContactFormInput } from "@/lib/contact";
import { fill } from "@/lib/i18n";
import { WEBSITE_EMAIL } from "../addresses";
import { appLink } from "../links";
import type { EmailContent } from "../types";
import { localeOf, textsFor } from "./common";

/** A new contact message, for the inbox (veronika@) in its user's language. */
export async function contactToInbox({
  name,
  email,
  message,
}: ContactFormInput): Promise<EmailContent | null> {
  if (!WEBSITE_EMAIL) return null;
  const t = textsFor(await localeOf(WEBSITE_EMAIL));
  const f = t.common.fields;
  return {
    to: WEBSITE_EMAIL,
    replyTo: email,
    subject: fill(t.contactToInbox.subject, { name }),
    message: `${f.name}: ${name}\n${f.email}: ${email}\n\n${message}`,
    automatic: [
      { label: t.contactToInbox.openInApp, url: appLink("/dashboard") },
    ],
  };
}
