import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { BUG_DESCRIPTION_MAX_LENGTH, BUG_TITLE_MAX_LENGTH } from "@/lib/types";

export interface BugFields {
  title: string;
  description: string;
}

/** The report's title and description. */
export function TextFields({
  register,
  errors,
}: {
  register: UseFormRegister<BugFields>;
  errors: FieldErrors<BugFields>;
}) {
  const dictionary = useDictionary();
  const { errors: messages } = dictionary;
  const t = dictionary.bugReports;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor="bug-title">{t.titleLabel}</Label>
        <Input
          id="bug-title"
          aria-invalid={!!errors.title}
          {...register("title", {
            validate: (value) =>
              value.trim().length > 0 || messages.titleRequired,
            maxLength: {
              value: BUG_TITLE_MAX_LENGTH,
              message: fill(messages.titleTooLong, {
                max: BUG_TITLE_MAX_LENGTH,
              }),
            },
          })}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="bug-description">{t.descriptionLabel}</Label>
        <Textarea
          id="bug-description"
          rows={5}
          className="max-h-64"
          placeholder={t.descriptionPlaceholder}
          aria-invalid={!!errors.description}
          {...register("description", {
            validate: (value) =>
              value.trim().length > 0 || messages.descriptionRequired,
            maxLength: {
              value: BUG_DESCRIPTION_MAX_LENGTH,
              message: fill(messages.descriptionTooLong, {
                max: BUG_DESCRIPTION_MAX_LENGTH,
              }),
            },
          })}
        />
        {errors.description && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>
    </>
  );
}
