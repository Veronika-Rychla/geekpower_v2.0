import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { QUIZ_BUILDERS } from "@/components/lessons/editor/quiz-builders";
import { useDictionary } from "@/components/i18n-provider";
import { KindPicker } from "./kind-picker";
import type { EditingQuiz } from "./types";

interface QuizFormProps {
  editing: EditingQuiz;
  /** Switches the kind of a new quiz. */
  setEditing: (editing: EditingQuiz) => void;
  /** Applies an edit of the draft, clearing the shown problem. */
  onEdit: (editing: EditingQuiz) => void;
  error: string | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function QuizForm(props: QuizFormProps) {
  const { editing, setEditing, error } = props;
  const dictionary = useDictionary();
  const t = dictionary.quizBuilder;
  const builder = QUIZ_BUILDERS[editing.draft.kind];

  return (
    <form className="flex flex-col gap-4" onSubmit={props.onSubmit}>
      {!editing.range && (
        <KindPicker editing={editing} setEditing={setEditing} />
      )}

      <builder.Form
        idPrefix={`quiz-${editing.id}`}
        draft={editing.draft}
        onChange={(draft) => props.onEdit({ ...editing, draft })}
      />

      {error && <p className="text-sm text-destructive">{error}</p>}

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>
          {dictionary.common.cancel}
        </DialogClose>
        <Button type="submit">{editing.range ? t.update : t.insert}</Button>
      </DialogFooter>
    </form>
  );
}
