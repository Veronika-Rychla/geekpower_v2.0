import type { RefObject } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

import { MarkdownEditorPane } from "@/components/markdown-editor/markdown-editor-pane";
import type { EditorView } from "@/components/markdown-editor/editor-chrome";
import { LessonPreview } from "@/components/lessons/editor/lesson-preview";
import { QuizToolbarButton } from "@/components/lessons/editor/quiz-dialog";
import { useDictionary } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

interface ContentPanesProps {
  id: string;
  field: UseFormRegisterReturn;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  getValue: () => string;
  setValue: (value: string) => void;
  onUploadingChange: (count: number) => void;
  isDirty: boolean;
  invalid: boolean;
  /** Which half phones show. */
  mobileView: EditorView;
  previewBody: string;
}

/** The MDX editor and its live preview, side by side. */
export function ContentPanes(props: ContentPanesProps) {
  const { textareaRef, mobileView, previewBody } = props;
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.editor;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <MarkdownEditorPane
        id={props.id}
        label={t.content}
        placeholder={t.contentPlaceholder}
        field={props.field}
        textareaRef={textareaRef}
        getValue={props.getValue}
        setValue={props.setValue}
        imageFolder="lessons"
        onUploadingChange={props.onUploadingChange}
        hint={t.contentHint}
        isDirty={props.isDirty}
        invalid={props.invalid}
        toolbarExtras={<QuizToolbarButton textareaRef={textareaRef} />}
        className={cn(mobileView !== "write" && "max-lg:hidden")}
      />

      <div
        className={cn(
          "h-[70vh] min-h-96 overflow-y-auto rounded-md border border-input p-4 sm:p-6",
          mobileView !== "preview" && "max-lg:hidden",
        )}
        aria-label={common.preview}
      >
        <LessonPreview source={previewBody} />
      </div>
    </div>
  );
}
