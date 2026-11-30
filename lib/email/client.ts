import "server-only";

import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);

/** Accounts and passwords (info@geekpower.cz): invites of teachers, password resets. */
export const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";

/**
 * Veronika (veronika@geekpower.cz): what website visitors get from a person, and the inbox
 * that hears about new contact messages and booking requests. Without it, visitor emails go
 * from FROM_EMAIL and the inbox gets nothing.
 */
export const WEBSITE_EMAIL = process.env.RESEND_WEBSITE_FROM_EMAIL || null;

/** The domain verified in Resend: the app can send from any address on it. */
const SENDING_DOMAIN = FROM_EMAIL.split("@")[1]?.toLowerCase();

/** Whether the app may send as `address` (say, a teacher's own geekpower.cz address). */
export function canSendAs(address: string): boolean {
  return address.toLowerCase().split("@")[1] === SENDING_DOMAIN;
}

/** `"Name" <address>`, the form Resend takes a sender's display name in. */
export function mailbox(name: string, address: string): string {
  const quoted = name.replace(/["\\\r\n]/g, "").trim();
  return quoted ? `"${quoted}" <${address}>` : address;
}

/** Who an email comes from, and where a reply goes if not back there. */
export interface Sender {
  from: string;
  replyTo?: string;
}
