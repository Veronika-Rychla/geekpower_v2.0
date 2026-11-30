import "server-only";

import { Resend } from "resend";
import type { Attachment } from "./types";

// The only place that talks to Resend.
const resend = new Resend(process.env.RESEND_API_KEY);

/** Development only: every email goes here instead, its real recipient in the subject. */
const REDIRECT_TO = process.env.EMAIL_REDIRECT_TO || null;

export interface OutgoingEmail {
  from: string;
  replyTo?: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: Attachment[];
}

/** Hands an email to Resend. Throws if it's rejected. */
export async function transmit(email: OutgoingEmail): Promise<void> {
  const { error } = await resend.emails.send(
    REDIRECT_TO
      ? { ...email, to: REDIRECT_TO, subject: `[${email.to}] ${email.subject}` }
      : email,
  );
  if (error) throw new Error(`${error.name}: ${error.message}`);
}
