"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { createWord, updateWord } from "@/lib/actions";
import { CategoryField } from "./category-field";
import { toFields, toInput } from "./lib";
import { SelectFields } from "./select-fields";
import { TermFields } from "./term-fields";
import { TextFields } from "./text-fields";
import type { WordFields, WordFormProps } from "./types";

export function WordForm({ word, lessons, onSuccess }: WordFormProps) {
  const { common, words: t } = useDictionary();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<WordFields>({ defaultValues: toFields(word) });

  const idPrefix = word ? `word-${word.guid}` : "word-new";

  async function onSubmit(fields: WordFields) {
    setFormError(null);
    const input = toInput(fields);
    const result = word
      ? await updateWord(word.guid, input)
      : await createWord(input);

    if ("error" in result) {
      setFormError(result.error);
      return;
    }
    onSuccess();
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{word ? t.editTitle : t.newTitle}</DialogTitle>
      </DialogHeader>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <TermFields
          idPrefix={idPrefix}
          register={register}
          errors={errors}
          control={control}
        />
        <CategoryField idPrefix={idPrefix} control={control} errors={errors} />
        <SelectFields
          idPrefix={idPrefix}
          register={register}
          lessons={lessons}
        />
        <TextFields idPrefix={idPrefix} register={register} errors={errors} />

        {formError && <p className="text-sm text-destructive">{formError}</p>}

        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {common.cancel}
          </DialogClose>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? common.saving
              : word
                ? common.saveChanges
                : common.save}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
