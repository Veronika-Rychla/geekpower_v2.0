import "server-only";

import { dictionaryFor } from "@/lib/dictionary";
import { ACCOUNTS_EMAIL, WEBSITE_EMAIL, canSendAs, mailbox } from "./addresses";
import type { EmailContent, EmailKind } from "./types";

// Display names don't change with the language
const names = () => dictionaryFor("cs").emails.common.senderNames;

/**
 * The address an email goes out from. For `teacher`, the author's own address when it's on
 * the domain the app sends from; else info@ (`fallback`).
 */
export function senderAddress(
  role: EmailKind<never>["from"],
  author?: EmailContent["author"],
): { address: string; name: string; fallback: boolean } {
  if (role === "website" && WEBSITE_EMAIL) {
    return { address: WEBSITE_EMAIL, name: names().website, fallback: false };
  }
  if (role === "teacher" && author && canSendAs(author.email)) {
    return { address: author.email, name: author.name, fallback: false };
  }
  return {
    address: ACCOUNTS_EMAIL,
    name: names().accounts,
    fallback: role === "teacher",
  };
}

/** The From and Reply-To headers of an email of `kind`. */
export function senderOf(
  kind: Pick<EmailKind<never>, "from" | "replyToWebsite">,
  content: EmailContent,
): { from: string; replyTo?: string } {
  const { address, name, fallback } = senderAddress(kind.from, content.author);
  const replyTo =
    content.replyTo ??
    (kind.replyToWebsite ? (WEBSITE_EMAIL ?? undefined) : undefined) ??
    // A teacher's email sent from info@: replies still reach the teacher
    (fallback ? content.author?.email : undefined);
  return { from: mailbox(name, address), replyTo };
}
