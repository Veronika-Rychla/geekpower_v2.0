import { useFieldArray, type Control } from "react-hook-form";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { WORD_ALTERNATIVES_MAX_COUNT, WORD_TEXT_MAX_LENGTH } from "@/lib/types";
import { Field } from "./field";
import type { FieldGroupProps, WordFields } from "./types";

/** The main Czech translation, with "Add alternative" revealing one more input each time. */
export function CzechField({
  idPrefix,
  register,
  errors,
  control,
}: FieldGroupProps & { control: Control<WordFields> }) {
  const { words: t, errors: e } = useDictionary();
  const alternatives = useFieldArray({ control, name: "czechAlternatives" });
  const maxLength = {
    value: WORD_TEXT_MAX_LENGTH,
    message: fill(e.wordTooLong, { max: WORD_TEXT_MAX_LENGTH }),
  };
  const alternativeError = errors.czechAlternatives?.find?.(
    (error) => error?.value,
  )?.value?.message;

  return (
    <Field
      id={`${idPrefix}-czech`}
      label={t.czech}
      error={errors.czech?.message ?? alternativeError}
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
      {alternatives.fields.map((alternative, index) => (
        <div key={alternative.id} className="flex items-center gap-1">
          <Input
            lang="cs"
            aria-label={fill(t.alternativeLabel, { number: index + 1 })}
            aria-invalid={!!errors.czechAlternatives?.[index]}
            {...register(`czechAlternatives.${index}.value`, { maxLength })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t.removeAlternative}
            onClick={() => alternatives.remove(index)}
          >
            <X />
          </Button>
        </div>
      ))}
      {alternatives.fields.length < WORD_ALTERNATIVES_MAX_COUNT && (
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto w-fit p-0"
          onClick={() => alternatives.append({ value: "" })}
        >
          <Plus />
          {t.addAlternative}
        </Button>
      )}
    </Field>
  );
}
