import { useFormContext } from "react-hook-form";

import { useDictionary } from "@/components/i18n-provider";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/lib/actions/constants";
import { fill } from "@/lib/i18n";
import { PasswordField } from "./password-field";
import type { Revealed } from "./use-revealed";

export interface NewPasswordValues {
  password: string;
  confirmPassword: string;
}

/** The new password, typed twice. Needs a `FormProvider` around it. */
export function NewPasswordFields({
  revealed,
  onToggle,
}: {
  revealed: Revealed<keyof NewPasswordValues>;
  onToggle: (field: keyof NewPasswordValues) => void;
}) {
  const t = useDictionary().setPassword;
  const {
    register,
    getValues,
    formState: { errors },
  } = useFormContext<NewPasswordValues>();

  return (
    <>
      <PasswordField
        id="password"
        label={t.newPassword}
        error={errors.password?.message}
        autoComplete="new-password"
        maxLength={PASSWORD_MAX_LENGTH}
        revealed={revealed.password}
        onToggle={() => onToggle("password")}
        {...register("password", {
          required: t.passwordRequired,
          minLength: {
            value: PASSWORD_MIN_LENGTH,
            message: fill(t.passwordTooShort, { min: PASSWORD_MIN_LENGTH }),
          },
        })}
      />
      <PasswordField
        id="confirmPassword"
        label={t.confirmPassword}
        error={errors.confirmPassword?.message}
        autoComplete="new-password"
        maxLength={PASSWORD_MAX_LENGTH}
        revealed={revealed.confirmPassword}
        onToggle={() => onToggle("confirmPassword")}
        {...register("confirmPassword", {
          required: t.confirmRequired,
          validate: (value) => value === getValues("password") || t.mismatch,
        })}
      />
    </>
  );
}
