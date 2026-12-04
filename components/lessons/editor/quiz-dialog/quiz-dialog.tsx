"use client";

import type { RefObject } from "react";
import { ListChecks } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ToolbarButton } from "@/components/markdown-editor/markdown-toolbar";
import { useDictionary } from "@/components/i18n-provider";
import { QUIZ_ICON_CLASS } from "./constants";
import { QuizForm } from "./quiz-form";
import { useQuizEditing } from "./use-quiz-editing";

/**
 * Toolbar button + dialog for building a quiz. With the caret inside an
 * existing quiz block it edits that quiz (keeping its id, so students'
 * saved answers stay attached); otherwise it inserts a new one at the caret.
 */
export function QuizToolbarButton({
  textareaRef,
}: {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}) {
  const dictionary = useDictionary();
  const t = dictionary.quizBuilder;
  const quiz = useQuizEditing(textareaRef);
  const { editing, setEditing } = quiz;

  return (
    <>
      <ToolbarButton
        label={t.button}
        icon={ListChecks}
        iconClassName={QUIZ_ICON_CLASS}
        onClick={quiz.open}
      />

      <Dialog
        open={editing !== null}
        onOpenChange={(isOpen) => !isOpen && setEditing(null)}
        onOpenChangeComplete={quiz.applyPendingInsert}
      >
        <DialogContent finalFocus={textareaRef} className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing?.range ? t.editTitle : t.insertTitle}
            </DialogTitle>
            <DialogDescription>{t.description}</DialogDescription>
          </DialogHeader>

          {editing && (
            <QuizForm
              editing={editing}
              setEditing={setEditing}
              onEdit={quiz.change}
              error={quiz.error}
              onSubmit={quiz.submit}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
