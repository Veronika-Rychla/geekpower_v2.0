import "server-only";

import { fill, type Locale } from "@/lib/i18n";
import { setPasswordLink } from "../links";
import type { EmailContent } from "../types";
import { greeted, textsFor } from "./common";

export interface InviteInput {
  to: string;
  firstName: string;
  /** The signed-in teacher or Admin who invites. */
  author: { firstName: string; name: string; email: string };
  /** Null when the author left the set-password link out. */
  token: string | null;
  /** The author's language: the new user hasn't picked one yet. */
  locale: Locale;
}

const invite =
  (kind: "teacherInvite" | "studentInvite") =>
  (input: InviteInput): EmailContent => {
    const t = textsFor(input.locale);
    return {
      to: input.to,
      subject: t[kind].subject,
      message: greeted(input.locale, input.firstName, t[kind].body),
      automatic:
        input.token === null
          ? []
          : [{ url: setPasswordLink(input.token) }, t.common.linkExpires],
      signature: fill(t.common.personalSignature, {
        name: input.author.firstName,
      }),
      author: input.author,
    };
  };

/** A new teacher's invite, from the Admin. */
export const teacherInvite = invite("teacherInvite");

/** A new student's invite, from their teacher. */
export const studentInvite = invite("studentInvite");
