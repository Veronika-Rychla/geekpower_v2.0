"use client";

import { useRef } from "react";

import { MarkdownToolbar } from "@/components/markdown-editor/markdown-toolbar";
import { ACCEPTED_IMAGE_TYPES } from "@/components/markdown-editor/upload-image";
import { cn } from "@/lib/utils";
import { EditorFooter } from "./editor-footer";
import type { MarkdownEditorPaneProps } from "./types";
import { useImageUploads } from "./use-image-uploads";

/**
 * The writing half of a Markdown editor: toolbar, textarea and image uploads
 * (paste, drop or the toolbar button) straight to Cloudinary. Shared by the
 * blog and lesson editors.
 */
export function MarkdownEditorPane({
  id,
  label,
  placeholder,
  field,
  textareaRef,
  getValue,
  setValue,
  imageFolder,
  onUploadingChange,
  hint,
  isDirty,
  invalid = false,
  toolbarExtras,
  className,
}: MarkdownEditorPaneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { ref: registerRef, ...fieldProps } = field;
  const { uploadImages, ...uploads } = useImageUploads({
    textareaRef,
    getValue,
    setValue,
    imageFolder,
    onUploadingChange,
  });

  return (
    <div
      className={cn(
        "flex h-[70vh] min-h-96 flex-col rounded-md border border-input transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
        invalid && "border-destructive",
        className,
      )}
    >
      <MarkdownToolbar
        textareaRef={textareaRef}
        onPickImage={() => fileInputRef.current?.click()}
      >
        {toolbarExtras}
      </MarkdownToolbar>
      <textarea
        id={id}
        aria-label={label}
        aria-invalid={invalid}
        placeholder={placeholder}
        className="flex-1 resize-none bg-transparent p-3 font-mono text-sm leading-relaxed outline-none placeholder:text-muted-foreground"
        spellCheck
        onPaste={uploads.onPaste}
        onDragOver={uploads.onDragOver}
        onDrop={uploads.onDrop}
        ref={(element) => {
          registerRef(element);
          textareaRef.current = element;
        }}
        {...fieldProps}
      />
      <EditorFooter
        uploadError={uploads.uploadError}
        uploadingCount={uploads.uploadingCount}
        hint={hint}
        isDirty={isDirty}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        multiple
        hidden
        onChange={(event) => {
          if (event.target.files) {
            void uploadImages(Array.from(event.target.files));
          }
          event.target.value = "";
        }}
      />
    </div>
  );
}
