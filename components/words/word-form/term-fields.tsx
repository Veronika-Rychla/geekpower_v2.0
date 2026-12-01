import { Input } from "@/components/ui/input";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { WORD_TEXT_MAX_LENGTH } from "@/lib/types";
import { Field } from "./field";
import type { FieldGroupProps } from "./types";

/** The English term, its Czech translation and the pronunciation. */
export function TermFields({ idPrefix, register, errors }: FieldGroupProps) {
  const { words: t, errors: e } = useDictionary();
  const maxLength = {
    value: WORD_TEXT_MAX_LENGTH,
    message: fill(e.wordTooLong, { max: WORD_TEXT_MAX_LENGTH }),
  };

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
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
        <Field
          id={`${idPrefix}-czech`}
          label={t.czech}
          error={errors.czech?.message}
        >
          <Input
            id={`${idPrefix}-czech`}
            lang="cs"
            aria-invalid={!!errors.czech}
            {...register("czech", {
              validate: (value) => value.trim() !== "" || e.czechRequired,
              maxLength,
            })}
          />
        </Field>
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
