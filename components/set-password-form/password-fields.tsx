import type {
  FieldErrors,
  UseFormGetValues,
  UseFormRegister,
} from "react-hook-form";

import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { PasswordInput } from "@/components/password-input";
import { fill } from "@/lib/i18n";
import type { SetPasswordFields } from "./types";
import type { Revealed } from "./use-revealed";

const PASSWORD_MIN_LENGTH = 8;

export function PasswordFields({
  register,
  getValues,
  errors,
  revealed,
  onToggle,
}: {
  register: UseFormRegister<SetPasswordFields>;
  getValues: UseFormGetValues<SetPasswordFields>;
  errors: FieldErrors<SetPasswordFields>;
  revealed: Revealed;
  onToggle: (field: keyof SetPasswordFields) => void;
}) {
  const t = useDictionary().setPassword;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">{t.newPassword}</Label>
        <PasswordInput
          id="password"
          revealed={revealed.password}
          onToggle={() => onToggle("password")}
          placeholder="••••••••"
          aria-invalid={!!errors.password}
          {...register("password", {
            required: t.passwordRequired,
            minLength: {
              value: PASSWORD_MIN_LENGTH,
              message: fill(t.passwordTooShort, { min: PASSWORD_MIN_LENGTH }),
            },
          })}
        />
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="confirmPassword">{t.confirmPassword}</Label>
        <PasswordInput
          id="confirmPassword"
          revealed={revealed.confirmPassword}
          onToggle={() => onToggle("confirmPassword")}
          placeholder="••••••••"
          aria-invalid={!!errors.confirmPassword}
          {...register("confirmPassword", {
            required: t.confirmRequired,
            validate: (value) => value === getValues("password") || t.mismatch,
          })}
        />
        {errors.confirmPassword && (
          <p className="text-sm text-destructive">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>
    </>
  );
}
