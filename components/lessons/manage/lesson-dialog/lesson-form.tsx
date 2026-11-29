import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import {
  ContentFormEnd,
  SlugField,
  slugRules,
  TitleField,
} from "@/components/content-form";
import { createLesson, updateLesson } from "@/lib/actions";
import { CourseField } from "./course-field";
import type { LessonDialogProps, LessonFields } from "./types";

export function LessonForm({
  lesson,
  courseGuid,
  courses,
  onSuccess,
}: LessonDialogProps & { onSuccess: () => void }) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.lessons;
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<LessonFields>({
    defaultValues: {
      ...(lesson ?? { title: "", slug: "", isDraft: true }),
      courseGuid,
    },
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
        <TitleField id={`${idPrefix}-title`} form={form} isNew={!lesson} />

        <SlugField
          id={`${idPrefix}-slug`}
          error={errors.slug?.message}
          kind="lesson"
          warnOnChange={!!lesson}
          {...register("slug", slugRules(t.slug))}
        />

        {lesson && courses.length > 1 && (
          <CourseField
            id={`${idPrefix}-course`}
            courses={courses}
            field={register("courseGuid")}
          />
        )}

        <ContentFormEnd
          draftField={register("isDraft")}
          error={formError}
          isSubmitting={isSubmitting}
          submitLabel={lesson ? common.saveChanges : t.createLesson}
        />
      </form>
    </>
  );
}
