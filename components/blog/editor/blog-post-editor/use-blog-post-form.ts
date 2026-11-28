import { useDeferredValue, useMemo, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";

import { estimateReadTime } from "@/components/blog/markdown/read-time";
import { useUnsavedChangesWarning } from "@/components/markdown-editor/editor-chrome";
import { createBlogPost, updateBlogPost } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";
import { EMPTY_POST } from "./constants";
import type { BlogPostEditorProps, BlogPostFields } from "./types";

/** The post form: its fields, the preview's text and read time, and saving. */
export function useBlogPostForm({ guid, defaultValues }: BlogPostEditorProps) {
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
    formState: { errors, isSubmitting, isDirty },
  } = useForm<BlogPostFields>({ defaultValues: defaultValues ?? EMPTY_POST });

  const message = useWatch({ control, name: "message" });
  // Lets typing stay responsive while the preview re-renders behind it
  const previewMessage = useDeferredValue(message);
  const readTime = useMemo(
    () => estimateReadTime(previewMessage),
    [previewMessage],
  );

  useUnsavedChangesWarning(isDirty);

  async function onSubmit(data: BlogPostFields) {
    setFormError(null);
    if (uploadingCount > 0) {
      setFormError(common.waitForUploads);
      return;
    }

    const result = guid
      ? await updateBlogPost(guid, data)
      : await createBlogPost(data);
    if ("error" in result) {
      setFormError(result.error);
      return;
    }

    router.push(`/blog/${result.guid}`);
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
    errors,
    isSubmitting,
    isDirty,
    previewMessage,
    readTime,
    formError,
    setUploadingCount,
    submit: handleSubmit(onSubmit),
    onKeyDown,
  };
}
