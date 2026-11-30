import "server-only";

import type { ContactFormInput } from "@/lib/contact";
import type { EmailContent } from "../types";
import { greeted, textsFor } from "./common";

/** The visitor's "thanks, I got your message", with a copy of it, in their language. */
export function contactReceived(input: ContactFormInput): EmailContent {
  const t = textsFor(input.locale);
  return {
    to: input.email,
    subject: t.contactReceived.subject,
    message: greeted(input.locale, input.name, t.contactReceived.body),
    automatic: [`${t.contactReceived.yourMessage}\n${input.message}`],
    signature: t.common.veronikaSignature,
  };
}
