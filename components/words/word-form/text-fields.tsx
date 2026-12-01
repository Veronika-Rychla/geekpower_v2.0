import { Textarea } from "@/components/ui/textarea";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { WORD_DEFINITION_MAX_LENGTH } from "@/lib/types";
import { Field } from "./field";
import type { FieldGroupProps } from "./types";

/** The definition and the example sentences, one per line. */
export function TextFields({ idPrefix, register, errors }: FieldGroupProps) {
  const { words: t, errors: e } = useDictionary();

  return (
    <>
      <Field
        id={`${idPrefix}-definition`}
        label={t.definition}
        error={errors.definition?.message}
      >
        <Textarea
          id={`${idPrefix}-definition`}
          rows={3}
          aria-invalid={!!errors.definition}
          {...register("definition", {
            maxLength: {
              value: WORD_DEFINITION_MAX_LENGTH,
              message: fill(e.definitionTooLong, {
                max: WORD_DEFINITION_MAX_LENGTH,
              }),
            },
          })}
        />
      </Field>
      <Field
        id={`${idPrefix}-examples`}
        label={t.examples}
        hint={t.examplesHint}
      >
        <Textarea
          id={`${idPrefix}-examples`}
          rows={4}
          lang="en"
          {...register("examples")}
        />
      </Field>
    </>
  );
}
