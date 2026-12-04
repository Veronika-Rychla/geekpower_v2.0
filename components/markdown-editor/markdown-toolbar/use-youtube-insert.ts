import { useRef, useState, type FormEvent, type RefObject } from "react";
import { useForm } from "react-hook-form";

import { insertBlock } from "@/components/markdown-editor/markdown-editing";

/** The "insert a YouTube video" dialog's state. */
export function useYoutubeInsert(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) {
  const [youtubeOpen, setYoutubeOpen] = useState(false);
  const form = useForm<{ url: string }>({ defaultValues: { url: "" } });
  // Inserted once the dialog has closed and focus is back in the textarea
  const pendingYoutubeUrl = useRef<string | null>(null);

  function openYoutube(open: boolean) {
    setYoutubeOpen(open);
    if (open) form.reset();
  }

  function submitYoutube(event: FormEvent<HTMLFormElement>) {
    // The dialog is portaled out of the editor's <form> in the DOM, but React
    // still bubbles the submit through the component tree, which would save the post
    event.stopPropagation();
    return form.handleSubmit(({ url }) => {
      pendingYoutubeUrl.current = url.trim();
      setYoutubeOpen(false);
    })(event);
  }

  function insertPendingYoutube(open: boolean) {
    const url = pendingYoutubeUrl.current;
    if (open || !url || !textareaRef.current) return;
    pendingYoutubeUrl.current = null;
    insertBlock(textareaRef.current, url);
  }

  return {
    youtubeOpen,
    form,
    openYoutube,
    submitYoutube,
    insertPendingYoutube,
  };
}
