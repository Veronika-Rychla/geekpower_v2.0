import "server-only";

import { dictionaryFor } from "@/lib/dictionary";
import {
  FROM_EMAIL,
  WEBSITE_EMAIL,
  canSendAs,
  mailbox,
  type Sender,
} from "./client";

// Display names don't change with the language
const names = () => dictionaryFor("cs").email;

/** info@: invites of teachers, password resets, a visitor's "we got your booking request". */
export function accountSender(replyTo?: string): Sender {
  return { from: mailbox(names().senderName, FROM_EMAIL), replyTo };
}

/** veronika@: the emails a website visitor gets from a person. */
export function websiteSender(): Sender {
  return WEBSITE_EMAIL
    ? { from: mailbox(names().websiteSenderName, WEBSITE_EMAIL) }
    : accountSender();
}

/**
 * A teacher's invite of a student: from the teacher's own address when it's on the domain
 * the app sends from, else from info@ with replies going to the teacher.
 */
export function teacherSender(teacher: {
  name: string;
  email: string;
}): Sender & { address: string; fallback: boolean } {
  if (canSendAs(teacher.email)) {
    return {
      from: mailbox(teacher.name, teacher.email),
      address: teacher.email,
      fallback: false,
    };
  }
  return {
    ...accountSender(teacher.email),
    address: FROM_EMAIL,
    fallback: true,
  };
}
