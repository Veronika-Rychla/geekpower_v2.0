import type { ReactNode, RefObject } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

import type { ImageFolder } from "@/lib/cloudinary";

export interface MarkdownEditorPaneProps {
  id: string;
  label: string;
  placeholder: string;
  /** The textarea's react-hook-form registration (its `ref` is merged with `textareaRef`). */
  field: UseFormRegisterReturn;
  /** Owned by the parent, so other UI (e.g. a dialog) can edit the text too. */
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  getValue: () => string;
  setValue: (value: string) => void;
  imageFolder: ImageFolder;
  /** Called with the number of images still uploading; save should wait for 0. */
  onUploadingChange: (count: number) => void;
  /** Footer text while nothing is uploading. */
  hint: string;
  isDirty: boolean;
  invalid?: boolean;
  /** Extra toolbar buttons. */
  toolbarExtras?: ReactNode;
  className?: string;
}
