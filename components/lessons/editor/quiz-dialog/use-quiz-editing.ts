import { useRef, useState, type FormEvent, type RefObject } from "react";

import {
  insertBlock,
  replaceSelection,
} from "@/components/markdown-editor/markdown-editing";
import { QUIZ_BUILDERS } from "@/components/lessons/editor/quiz-builders";
import { findQuizBlockAt, newQuizId } from "@/lib/quizzes";
import { useDictionary } from "@/components/i18n-provider";
import { KINDS } from "./constants";
import type { EditingQuiz } from "./types";

/** The quiz being built, and putting it into the textarea once the dialog closes. */
export function useQuizEditing(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) {
  const t = useDictionary().quizBuilder;
  const [editing, setEditing] = useState<EditingQuiz | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Applied once the dialog has closed and focus is back in the textarea
  const pendingInsert = useRef<{
    text: string;
    range: EditingQuiz["range"];
  } | null>(null);

  function open() {
    const textarea = textareaRef.current;
    if (!textarea) return;
    setError(null);

    const block = findQuizBlockAt(textarea.value, textarea.selectionStart);
    const draft = block && QUIZ_BUILDERS[block.kind].fromMdx(block.text);
    const id = block?.text.match(/\bid="([^"]+)"/)?.[1];
    if (block && draft && id) {
      setEditing({ id, draft, range: { start: block.start, end: block.end } });
    } else {
      setEditing({
        id: newQuizId(textarea.value),
        draft: QUIZ_BUILDERS[KINDS[0]].empty(),
        range: null,
      });
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // The dialog is portaled out of the editor's <form> in the DOM, but React
    // still bubbles the submit through the component tree, which would save the section
    event.stopPropagation();
    if (!editing) return;

    const builder = QUIZ_BUILDERS[editing.draft.kind];
    const problem = builder.validate(editing.draft, t);
    if (problem) {
      setError(problem);
      return;
    }
    pendingInsert.current = {
      text: builder.toMdx(editing.draft, editing.id),
      range: editing.range,
    };
    setEditing(null);
  }

  function applyPendingInsert(isOpen: boolean) {
    const pending = pendingInsert.current;
    const textarea = textareaRef.current;
    if (isOpen || !pending || !textarea) return;
    pendingInsert.current = null;

    if (pending.range) {
      textarea.setSelectionRange(pending.range.start, pending.range.end);
      replaceSelection(textarea, pending.text);
    } else {
      insertBlock(textarea, pending.text);
    }
  }

  function change(next: EditingQuiz) {
    setEditing(next);
    setError(null);
  }

  return {
    editing,
    setEditing,
    change,
    error,
    open,
    submit,
    applyPendingInsert,
  };
}
