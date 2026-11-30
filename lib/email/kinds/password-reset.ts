import "server-only";

import type { Locale } from "@/lib/i18n";
import { setPasswordLink } from "../links";
import type { EmailContent } from "../types";
import { greeted, textsFor } from "./common";

export interface PasswordResetInput {
  to: string;
  firstName: string;
  token: string;
  locale: Locale;
}

/** "Forgot password?": a set-password link, in the recipient's language. */
export function passwordReset(input: PasswordResetInput): EmailContent {
  const t = textsFor(input.locale);
  return {
    to: input.to,
    subject: t.passwordReset.subject,
    message: greeted(input.locale, input.firstName, t.passwordReset.body),
    automatic: [
      { url: setPasswordLink(input.token) },
      t.common.linkExpires,
      t.passwordReset.notRequested,
    ],
  };
}
