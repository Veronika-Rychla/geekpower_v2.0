import { z } from "zod";
import { fill } from "@/lib/i18n";
import type { ErrorMessages } from "@/lib/actions/input";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/lib/actions/constants";

/** What a new password must satisfy. */
export function newPasswordSchema(e: ErrorMessages) {
  return z
    .string()
    .min(
      PASSWORD_MIN_LENGTH,
      fill(e.passwordTooShort, { min: PASSWORD_MIN_LENGTH }),
    )
    .max(PASSWORD_MAX_LENGTH);
}
