import { useRef, useState, type FormEvent, type RefObject } from "react";

import { parseYoutubeUrl } from "@/components/blog/markdown/remark-youtube";
import { insertBlock } from "@/components/markdown-editor/markdown-editing";
import { useDictionary } from "@/components/i18n-provider";

/** The "insert a YouTube video" dialog's state. */
export function useYoutubeInsert(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) {
  const t = useDictionary().markdownEditor;
  const [youtubeOpen, setYoutubeOpen] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [youtubeError, setYoutubeError] = useState<string | null>(null);
  // Inserted once the dialog has closed and focus is back in the textarea
  const pendingYoutubeUrl = useRef<string | null>(null);

  function openYoutube(open: boolean) {
    setYoutubeOpen(open);
    if (open) {
      setYoutubeUrl("");
      setYoutubeError(null);
    }
  }

  function submitYoutube(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // The dialog is portaled out of the editor's <form> in the DOM, but React
    // still bubbles the submit through the component tree, which would save the post
    event.stopPropagation();
    if (!parseYoutubeUrl(youtubeUrl)) {
      setYoutubeError(t.youtube.invalid);
      return;
    }
    pendingYoutubeUrl.current = youtubeUrl.trim();
    setYoutubeOpen(false);
  }

  function insertPendingYoutube(open: boolean) {
    const url = pendingYoutubeUrl.current;
    if (open || !url || !textareaRef.current) return;
    pendingYoutubeUrl.current = null;
    insertBlock(textareaRef.current, url);
  }

  function changeUrl(url: string) {
    setYoutubeUrl(url);
    setYoutubeError(null);
  }

  return {
    youtubeOpen,
    youtubeUrl,
    youtubeError,
    openYoutube,
    changeUrl,
    submitYoutube,
    insertPendingYoutube,
  };
}
