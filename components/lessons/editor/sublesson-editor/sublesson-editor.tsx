"use client";

import { useRef, useState } from "react";

import {
  EditorViewTabs,
  type EditorView,
} from "@/components/markdown-editor/editor-chrome";
import { useDictionary } from "@/components/i18n-provider";
import { ContentPanes } from "./content-panes";
import { EditorHeader } from "./editor-header";
import { TitleSlugFields } from "./title-slug-fields";
import type { SublessonEditorProps } from "./types";
import { useSublessonForm } from "./use-sublesson-form";
import { useVersionLoader } from "./use-version-loader";
import { VersionNotice } from "./version-notice";

/** Full-page editor for one lesson section: MDX on the left, live preview on the right. */
export function SublessonEditor(props: SublessonEditorProps) {
  const { lesson, sublesson, history } = props;
  const t = useDictionary().editor;
  const [mobileView, setMobileView] = useState<EditorView>("write");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const form = useSublessonForm(props);
  const { register, getValues, setValue, errors, isSubmitting, isDirty } = form;
  const versions = useVersionLoader(form);
  const { loadedVersion } = versions;

  const idPrefix = sublesson ? `sublesson-${sublesson.guid}` : "sublesson-new";
  const cancelHref = sublesson
    ? `/lessons/${lesson.slug}/${sublesson.slug}`
    : `/courses/${lesson.courseSlug}`;

  return (
    <form
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6"
      onSubmit={form.submit}
      onKeyDown={form.onKeyDown}
    >
      <EditorHeader
        lesson={lesson}
        sublesson={sublesson}
        history={history}
        versions={versions}
        draftField={register("isDraft")}
        cancelHref={cancelHref}
        isDirty={isDirty}
        isSubmitting={isSubmitting}
      />

      {loadedVersion && <VersionNotice loadedVersion={loadedVersion} />}

      {form.formError && (
        <pre className="rounded-md border border-destructive/50 bg-destructive/10 p-3 font-mono text-xs whitespace-pre-wrap text-destructive">
          {form.formError}
        </pre>
      )}

      <TitleSlugFields
        idPrefix={idPrefix}
        isNew={!sublesson}
        register={register}
        setValue={setValue}
        errors={errors}
      />

      <EditorViewTabs view={mobileView} onChange={setMobileView} />

      <ContentPanes
        id={`${idPrefix}-body`}
        field={register("body", {
          validate: (value) => value.trim().length > 0 || t.contentRequired,
        })}
        textareaRef={textareaRef}
        getValue={() => getValues("body")}
        setValue={(value) => setValue("body", value, { shouldDirty: true })}
        onUploadingChange={form.setUploadingCount}
        isDirty={isDirty}
        invalid={!!errors.body}
        mobileView={mobileView}
        previewBody={form.previewBody}
      />

      {errors.body && (
        <p className="text-sm text-destructive">{errors.body.message}</p>
      )}
    </form>
  );
}
