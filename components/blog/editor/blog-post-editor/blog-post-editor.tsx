"use client";

import { useRef, useState } from "react";

import {
  EditorViewTabs,
  type EditorView,
} from "@/components/markdown-editor/editor-chrome";
import { useDictionary } from "@/components/i18n-provider";
import { ContentPanes } from "./content-panes";
import { EditorHeader } from "./editor-header";
import { TitleSummaryFields } from "./title-summary-fields";
import type { BlogPostEditorProps } from "./types";
import { TypeFields } from "./type-fields";
import { useBlogPostForm } from "./use-blog-post-form";

export function BlogPostEditor(props: BlogPostEditorProps) {
  const { guid } = props;
  const t = useDictionary().blog;
  const [mobileView, setMobileView] = useState<EditorView>("write");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const form = useBlogPostForm(props);
  const { register, getValues, setValue, errors, isDirty } = form;

  const idPrefix = guid ? `blog-${guid}` : "blog-new";
  const cancelHref = guid ? `/blog/${guid}` : "/dashboard";

  return (
    <form
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6"
      onSubmit={form.submit}
      onKeyDown={form.onKeyDown}
    >
      <EditorHeader
        isNew={!guid}
        draftField={register("isDraft")}
        cancelHref={cancelHref}
        isDirty={isDirty}
        isSubmitting={form.isSubmitting}
      />

      {form.formError && (
        <p className="text-sm text-destructive">{form.formError}</p>
      )}

      <TitleSummaryFields
        idPrefix={idPrefix}
        register={register}
        errors={errors}
      />

      <TypeFields
        register={register}
        errors={errors}
        readTime={form.readTime}
      />

      <EditorViewTabs view={mobileView} onChange={setMobileView} />

      <ContentPanes
        id={`${idPrefix}-message`}
        field={register("message", {
          validate: (value) => value.trim().length > 0 || t.messageRequired,
        })}
        textareaRef={textareaRef}
        getValue={() => getValues("message")}
        setValue={(value) => setValue("message", value, { shouldDirty: true })}
        onUploadingChange={form.setUploadingCount}
        isDirty={isDirty}
        invalid={!!errors.message}
        mobileView={mobileView}
        previewMessage={form.previewMessage}
      />

      {errors.message && (
        <p className="text-sm text-destructive">{errors.message.message}</p>
      )}
    </form>
  );
}
