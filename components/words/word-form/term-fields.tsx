import type { Control } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { WORD_TEXT_MAX_LENGTH } from "@/lib/types";
import { CzechField } from "./czech-field";
import { Field } from "./field";
import type { FieldGroupProps, WordFields } from "./types";

/** The English term, its Czech translations and the pronunciation. */
export function TermFields({
  idPrefix,
  register,
  errors,
  control,
}: FieldGroupProps & { control: Control<WordFields> }) {
  const { words: t, errors: e } = useDictionary();
  const maxLength = {
    value: WORD_TEXT_MAX_LENGTH,
    message: fill(e.wordTooLong, { max: WORD_TEXT_MAX_LENGTH }),
  };

  return (
    <>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <Field
          id={`${idPrefix}-english`}
          label={t.english}
          error={errors.english?.message}
        >
          <Input
            id={`${idPrefix}-english`}
            lang="en"
            aria-invalid={!!errors.english}
            {...register("english", {
              validate: (value) => value.trim() !== "" || e.englishRequired,
              maxLength,
            })}
          />
        </Field>
        <CzechField
          idPrefix={idPrefix}
          register={register}
          errors={errors}
          control={control}
        />
      </div>
      <Field
        id={`${idPrefix}-pronunciation`}
        label={t.pronunciation}
        error={errors.pronunciation?.message}
      >
        <Input
          id={`${idPrefix}-pronunciation`}
          placeholder={t.pronunciationPlaceholder}
          className="font-mono"
          {...register("pronunciation", { maxLength })}
        />
      </Field>
    </>
  );
}
