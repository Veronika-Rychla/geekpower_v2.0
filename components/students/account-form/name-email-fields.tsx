import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import type { AccountFields } from "./types";

export function NameEmailFields({
  id,
  register,
  errors,
}: {
  /** Prefixes an input's name into its unique id. */
  id: (name: string) => string;
  register: UseFormRegister<AccountFields>;
  errors: FieldErrors<AccountFields>;
}) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.students;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={id("first-name")}>{t.firstName}</Label>
        <Input
          id={id("first-name")}
          placeholder={t.firstNamePlaceholder}
          aria-invalid={!!errors.firstName}
          {...register("firstName", { required: t.firstNameRequired })}
        />
        {errors.firstName && (
          <p className="text-sm text-destructive">{errors.firstName.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={id("last-name")}>{t.lastName}</Label>
        <Input
          id={id("last-name")}
          placeholder={t.lastNamePlaceholder}
          aria-invalid={!!errors.lastName}
          {...register("lastName", { required: t.lastNameRequired })}
        />
        {errors.lastName && (
          <p className="text-sm text-destructive">{errors.lastName.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={id("email")}>{common.email}</Label>
        <Input
          id={id("email")}
          type="email"
          placeholder={t.emailPlaceholder}
          aria-invalid={!!errors.email}
          {...register("email", {
            required: t.emailRequired,
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: t.emailInvalid,
            },
          })}
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>
    </>
  );
}
