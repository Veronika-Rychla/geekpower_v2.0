import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  type LucideIcon,
} from "lucide-react";

import {
  prefixLines,
  replaceSelection,
  wrapSelection,
} from "@/components/markdown-editor/markdown-editing";
import type { Dictionary } from "@/lib/dictionary";

type ToolbarLabel = keyof Dictionary["markdownEditor"]["toolbar"];

export interface ToolbarAction {
  label: ToolbarLabel;
  icon: LucideIcon;
  run: (textarea: HTMLTextAreaElement) => void;
}

export const FORMAT_ACTIONS: ToolbarAction[][] = [
  [
    {
      label: "bold",
      icon: Bold,
      run: (t) => wrapSelection(t, "**", "**", "tučně"),
    },
    {
      label: "italic",
      icon: Italic,
      run: (t) => wrapSelection(t, "*", "*", "kurzíva"),
    },
    {
      label: "code",
      icon: Code,
      run: (t) => wrapSelection(t, "`", "`", "code"),
    },
  ],
  [
    { label: "heading", icon: Heading2, run: (t) => prefixLines(t, "## ") },
    { label: "subheading", icon: Heading3, run: (t) => prefixLines(t, "### ") },
  ],
  [
    { label: "bulletList", icon: List, run: (t) => prefixLines(t, "- ") },
    {
      label: "numberedList",
      icon: ListOrdered,
      run: (t) => prefixLines(t, "1. "),
    },
    { label: "quote", icon: Quote, run: (t) => prefixLines(t, "> ") },
  ],
  [
    {
      label: "link",
      icon: Link2,
      run: (t) => {
        const selected = t.value.slice(t.selectionStart, t.selectionEnd);
        const text = selected || "text odkazu";
        const url = "https://";
        // Select the URL so it can be typed or pasted over right away
        replaceSelection(t, `[${text}](${url})`, [
          text.length + 3,
          text.length + 3 + url.length,
        ]);
      },
    },
  ],
];
