import type { RefObject } from "react";

/** "Můj obrázek.final.png" → "Můj obrázek.final" (brackets would break the Markdown). */
export function altFromFileName(name: string): string {
  return name.replace(/\.[^.]+$/, "").replace(/[[\]]/g, "") || "obrázek";
}

export function imageFiles(files: FileList): File[] {
  return Array.from(files).filter((file) => file.type.startsWith("image/"));
}

/** Swaps an upload placeholder for the final Markdown, keeping the caret where it was. */
export function replacePlaceholder(
  {
    textareaRef,
    getValue,
    setValue,
  }: {
    textareaRef: RefObject<HTMLTextAreaElement | null>;
    getValue: () => string;
    setValue: (value: string) => void;
  },
  placeholder: string,
  replacement: string,
) {
  const value = getValue();
  const index = value.indexOf(placeholder);
  if (index === -1) return; // removed while uploading

  const textarea = textareaRef.current;
  const hadFocus = !!textarea && document.activeElement === textarea;
  const selection = textarea
    ? [textarea.selectionStart, textarea.selectionEnd]
    : [0, 0];

  setValue(
    value.slice(0, index) +
      replacement +
      value.slice(index + placeholder.length),
  );

  if (textarea && hadFocus) {
    const placeholderEnd = index + placeholder.length;
    const shift = (pos: number) =>
      pos >= placeholderEnd
        ? pos + replacement.length - placeholder.length
        : Math.min(pos, index + replacement.length);
    textarea.setSelectionRange(shift(selection[0]), shift(selection[1]));
  }
}
