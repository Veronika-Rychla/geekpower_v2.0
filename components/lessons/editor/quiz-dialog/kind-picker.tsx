import { QUIZ_BUILDERS } from "@/components/lessons/editor/quiz-builders";
import { cn } from "@/lib/utils";
import { useDictionary } from "@/components/i18n-provider";
import { KINDS } from "./constants";
import type { EditingQuiz } from "./types";

/** Which kind of quiz to insert. */
export function KindPicker({
  editing,
  setEditing,
}: {
  editing: EditingQuiz;
  setEditing: (editing: EditingQuiz) => void;
}) {
  const t = useDictionary().quizBuilder;
  return (
    <div
      className="flex flex-wrap gap-2"
      role="radiogroup"
      aria-label={t.kindLabel}
    >
      {KINDS.map((kind) => (
        <button
          key={kind}
          type="button"
          role="radio"
          aria-checked={editing.draft.kind === kind}
          onClick={() =>
            setEditing({ ...editing, draft: QUIZ_BUILDERS[kind].empty() })
          }
          className={cn(
            "flex flex-col items-start rounded-md border px-3 py-2 text-left text-sm",
            editing.draft.kind === kind
              ? "border-primary bg-primary/10"
              : "border-input hover:bg-muted",
          )}
        >
          <span className="font-medium">{t.kinds[kind].label}</span>
          <span className="text-xs text-muted-foreground">
            {t.kinds[kind].description}
          </span>
        </button>
      ))}
    </div>
  );
}
