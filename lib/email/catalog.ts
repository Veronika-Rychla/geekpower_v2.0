import "server-only";

import type { EmailKind } from "./types";
import { passwordReset } from "./kinds/password-reset";
import { studentInvite, teacherInvite } from "./kinds/invite";
import { bookingStatus } from "./kinds/booking-status";
import { bookingReceived } from "./kinds/booking-received";
import { bookingToInbox } from "./kinds/booking-to-inbox";
import { contactReceived } from "./kinds/contact-received";
import { contactToInbox } from "./kinds/contact-to-inbox";

/*
 * Every email the app sends. To add one:
 *   1. its texts: a key under `emails` in messages/cs.json and en.json, named like the entry;
 *   2. a builder in kinds/ that turns its input into an EmailContent (no sending);
 *   3. an entry here, then `sendEmail("<name>", input)` where it happens;
 *   4. a row in the table of emails in AGENTS.md.
 * `from`: "accounts" is info@, "website" veronika@ (RESEND_WEBSITE_FROM_EMAIL), "teacher"
 * the author's own address when the app may send from it, else info@ with Reply-To them.
 */
export const emails = {
  passwordReset: { from: "accounts", onError: "log", build: passwordReset },
  teacherInvite: { from: "accounts", onError: "throw", build: teacherInvite },
  studentInvite: { from: "teacher", onError: "throw", build: studentInvite },
  bookingStatus: { from: "website", onError: "log", build: bookingStatus },
  bookingReceived: {
    from: "accounts",
    replyToWebsite: true,
    onError: "log",
    build: bookingReceived,
  },
  bookingToInbox: { from: "accounts", onError: "log", build: bookingToInbox },
  contactReceived: { from: "website", onError: "log", build: contactReceived },
  contactToInbox: { from: "accounts", onError: "log", build: contactToInbox },
} as const satisfies Record<string, EmailKind<never>>;

export type EmailName = keyof typeof emails;

export type EmailInput<Name extends EmailName> = Parameters<
  (typeof emails)[Name]["build"]
>[0];
