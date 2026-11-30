import "server-only";

import type { EmailText } from "@/lib/types";
import { resend, type Sender } from "./client";
import { textToHtml } from "./html";

/** What the app adds between the message and the signature; empty strings add nothing. */
interface AutomaticPart {
  html: string;
  text: string;
  attachments?: { filename: string; content: Buffer; contentType: string }[];
}

/**
 * Sends an email whose text was written (or approved) in the app, as plain text with
 * web addresses linked, from `sender`. Throws if Resend rejects it.
 */
export async function sendComposedEmail(
  sender: Sender,
  to: string,
  email: EmailText,
  automatic: AutomaticPart,
): Promise<void> {
  // Browsers may send textarea newlines as CRLF
  const message = email.message.replace(/\r\n?/g, "\n");
  const signature = email.signature.replace(/\r\n?/g, "\n");

  const { error } = await resend.emails.send({
    from: sender.from,
    replyTo: sender.replyTo,
    to,
    subject: email.subject,
    html: [
      textToHtml(message),
      automatic.html,
      ...(signature ? [textToHtml(signature)] : []),
    ].join("\n"),
    text: [message, automatic.text, signature].filter(Boolean).join("\n\n"),
    attachments: automatic.attachments,
  });

  if (error) {
    throw new Error(`${error.name}: ${error.message}`);
  }
}
