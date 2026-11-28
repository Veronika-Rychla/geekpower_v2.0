import type { RefObject } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

import { BlogMarkdown } from "@/components/blog/markdown/blog-markdown";
import { MarkdownEditorPane } from "@/components/markdown-editor/markdown-editor-pane";
import type { EditorView } from "@/components/markdown-editor/editor-chrome";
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
  previewMessage: string;
}

/** The Markdown editor and its live preview, side by side. */
export function ContentPanes(props: ContentPanesProps) {
  const { mobileView, previewMessage } = props;
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.blog;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <MarkdownEditorPane
        id={props.id}
        label={t.message}
        placeholder={t.messagePlaceholder}
        field={props.field}
        textareaRef={props.textareaRef}
        getValue={props.getValue}
        setValue={props.setValue}
        imageFolder="blog"
        onUploadingChange={props.onUploadingChange}
        hint={t.messageHint}
        isDirty={props.isDirty}
        invalid={props.invalid}
        className={cn(mobileView !== "write" && "max-lg:hidden")}
      />

      <div
        className={cn(
          "h-[70vh] min-h-96 overflow-y-auto rounded-md border border-input p-4 sm:p-6",
          mobileView !== "preview" && "max-lg:hidden",
        )}
        aria-label={common.preview}
      >
        {previewMessage.trim() ? (
          <div className="prose prose-invert max-w-none">
            <BlogMarkdown content={previewMessage} />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{common.previewEmpty}</p>
        )}
      </div>
    </div>
  );
}
