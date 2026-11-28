import { useDeferredValue, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";

import { useUnsavedChangesWarning } from "@/components/markdown-editor/editor-chrome";
import { createSublesson, updateSublesson } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";
import type { SublessonEditorProps, SublessonFields } from "./types";

/** The section form: its fields, the preview's text and saving. */
export function useSublessonForm({ lesson, sublesson }: SublessonEditorProps) {
  const router = useRouter();
  const { common } = useDictionary();
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadingCount, setUploadingCount] = useState(0);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<SublessonFields>({
    defaultValues: sublesson ?? {
      title: "",
      slug: "",
      body: "",
      isDraft: true,
    },
  });

  const body = useWatch({ control, name: "body" });
  const previewBody = useDeferredValue(body);

  useUnsavedChangesWarning(isDirty);

  async function onSubmit(data: SublessonFields) {
    setFormError(null);
    if (uploadingCount > 0) {
      setFormError(common.waitForUploads);
      return;
    }

    const result = sublesson
      ? await updateSublesson(sublesson.guid, data)
      : await createSublesson(lesson.guid, data);
    if ("error" in result) {
      setFormError(result.error);
      return;
    }

    router.push(result.href);
  }

  /** Ctrl/Cmd+S saves. */
  function onKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      void handleSubmit(onSubmit)();
    }
  }

  return {
    register,
    getValues,
    setValue,
    reset,
    errors,
    isSubmitting,
    isDirty,
    previewBody,
    formError,
    setFormError,
    setUploadingCount,
    submit: handleSubmit(onSubmit),
    onKeyDown,
  };
}
