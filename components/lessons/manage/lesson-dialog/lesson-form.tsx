import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { createLesson, updateLesson } from "@/lib/actions";
import { LessonTitleField } from "./lesson-title-field";
import { slugRules } from "./lib";
import { SlugField } from "./slug-field";
import type { LessonDialogProps, LessonFields } from "./types";

export function LessonForm({
  lesson,
  onSuccess,
}: LessonDialogProps & { onSuccess: () => void }) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.lessons;
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<LessonFields>({
    defaultValues: lesson ?? { title: "", slug: "", isDraft: true },
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const idPrefix = lesson ? `lesson-${lesson.guid}` : "lesson-new";

  async function onSubmit(data: LessonFields) {
    setFormError(null);
    const result = lesson
      ? await updateLesson(lesson.guid, data)
      : await createLesson(data);
    if ("error" in result) {
      setFormError(result.error);
      return;
    }
    onSuccess();
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{lesson ? t.editLesson : t.newLesson}</DialogTitle>
        {!lesson && (
          <DialogDescription>{t.newLessonDescription}</DialogDescription>
        )}
      </DialogHeader>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <LessonTitleField
          id={`${idPrefix}-title`}
          form={form}
          isNew={!lesson}
        />

        <SlugField
          id={`${idPrefix}-slug`}
          error={errors.slug?.message}
          kind="lesson"
          warnOnChange={!!lesson}
          {...register("slug", slugRules(t.slug))}
        />

        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            {...register("isDraft")}
          />
          {t.draftHiddenCheckbox}
        </label>

        {formError && <p className="text-sm text-destructive">{formError}</p>}

        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {common.cancel}
          </DialogClose>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? common.saving
              : lesson
                ? common.saveChanges
                : t.createLesson}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
