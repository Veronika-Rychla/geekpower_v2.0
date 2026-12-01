import { Controller, type Control, type FieldErrors } from "react-hook-form";

import { useDictionary } from "@/components/i18n-provider";
import { MultiSelect } from "@/components/multi-select";
import { WORD_CATEGORIES } from "@/lib/types";
import { Field } from "./field";
import type { WordFields } from "./types";

/** The fields of IT the word belongs to: one or more, picked in a multi-select. */
export function CategoryField({
  idPrefix,
  control,
  errors,
}: {
  idPrefix: string;
  control: Control<WordFields>;
  errors: FieldErrors<WordFields>;
}) {
  const { words: t, errors: e } = useDictionary();
  const options = WORD_CATEGORIES.map((category) => ({
    value: category,
    label: t.categories[category],
  }));

  return (
    <Field
      id={`${idPrefix}-categories`}
      label={t.category}
      error={errors.categories?.message}
    >
      <Controller
        control={control}
        name="categories"
        rules={{
          validate: (value) => value.length > 0 || e.categoryRequired,
        }}
        render={({ field, fieldState }) => (
          <MultiSelect
            id={`${idPrefix}-categories`}
            options={options}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            placeholder={t.categoryPlaceholder}
            invalid={fieldState.invalid}
          />
        )}
      />
    </Field>
  );
}
