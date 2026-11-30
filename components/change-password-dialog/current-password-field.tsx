import { useFormContext } from "react-hook-form";

import { useDictionary } from "@/components/i18n-provider";
import { PasswordField } from "@/components/password-input";
import { PASSWORD_MAX_LENGTH } from "@/lib/actions/constants";
import type { ChangePasswordValues } from "./constants";

/** The password the user has now, asked before it can be changed. */
export function CurrentPasswordField({
  revealed,
  onToggle,
}: {
  revealed?: boolean;
  onToggle: () => void;
}) {
  const t = useDictionary().changePassword;
  const {
    register,
    formState: { errors },
  } = useFormContext<ChangePasswordValues>();

  return (
    <PasswordField
      id="currentPassword"
      label={t.currentPassword}
      error={errors.currentPassword?.message}
      autoComplete="current-password"
      maxLength={PASSWORD_MAX_LENGTH}
      revealed={revealed}
      onToggle={onToggle}
      {...register("currentPassword", { required: t.currentRequired })}
    />
  );
}
