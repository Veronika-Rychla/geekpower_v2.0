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
import { createCourse, updateCourse } from "@/lib/actions";
import { DescriptionField } from "./description-field";
import type { CourseDialogProps, CourseFields } from "./types";

export function CourseForm({
  course,
  onSuccess,
}: CourseDialogProps & { onSuccess: () => void }) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.courses;
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<CourseFields>({
    defaultValues: course ?? {
      title: "",
      slug: "",
      description: "",
      isDraft: true,
    },
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const idPrefix = course ? `course-${course.guid}` : "course-new";

  async function onSubmit(data: CourseFields) {
    setFormError(null);
    const result = course
      ? await updateCourse(course.guid, data)
      : await createCourse(data);
    if ("error" in result) {
      setFormError(result.error);
      return;
    }
    onSuccess();
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{course ? t.editCourse : t.newCourse}</DialogTitle>
        {!course && (
          <DialogDescription>{t.newCourseDescription}</DialogDescription>
        )}
      </DialogHeader>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <TitleField id={`${idPrefix}-title`} form={form} isNew={!course} />

        <SlugField
          id={`${idPrefix}-slug`}
          error={errors.slug?.message}
          kind="course"
          warnOnChange={!!course}
          {...register("slug", slugRules(dictionary.lessons.slug))}
        />

        <DescriptionField
          id={`${idPrefix}-description`}
          register={register}
          error={errors.description?.message}
        />

        <ContentFormEnd
          draftField={register("isDraft")}
          error={formError}
          isSubmitting={isSubmitting}
          submitLabel={course ? common.saveChanges : t.createCourse}
        />
      </form>
    </>
  );
}
