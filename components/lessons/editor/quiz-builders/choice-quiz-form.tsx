import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CHOICE_MAX_OPTIONS, CHOICE_MIN_OPTIONS } from "@/lib/quizzes";
import { useDictionary } from "@/components/i18n-provider";
import { ChoiceOptionRow } from "./choice-option-row";
import type { ChoiceQuizDraft, QuizFormProps } from "./types";

export function ChoiceQuizForm({
  idPrefix,
  draft,
  onChange,
}: QuizFormProps<ChoiceQuizDraft>) {
  const builderText = useDictionary().quizBuilder;
  const t = builderText.choice;

  function setOption(index: number, text: string) {
    onChange({
      ...draft,
      options: draft.options.map((option, i) => (i === index ? text : option)),
    });
  }

  function removeOption(index: number) {
    const correctIndex =
      draft.correctIndex === index
        ? -1
        : draft.correctIndex > index
          ? draft.correctIndex - 1
          : draft.correctIndex;
    onChange({
      ...draft,
      options: draft.options.filter((_, i) => i !== index),
      correctIndex,
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-question`}>{t.question}</Label>
        <Textarea
          id={`${idPrefix}-question`}
          rows={2}
          className="min-h-0"
          value={draft.question}
          onChange={(event) =>
            onChange({ ...draft, question: event.target.value })
          }
          autoFocus
        />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">{t.options}</legend>
        {draft.options.map((option, index) => (
          <ChoiceOptionRow
            key={index}
            idPrefix={idPrefix}
            index={index}
            option={option}
            isCorrect={draft.correctIndex === index}
            canRemove={draft.options.length > CHOICE_MIN_OPTIONS}
            onCorrect={() => onChange({ ...draft, correctIndex: index })}
            onChange={(text) => setOption(index, text)}
            onRemove={() => removeOption(index)}
          />
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 self-start"
          disabled={draft.options.length >= CHOICE_MAX_OPTIONS}
          onClick={() =>
            onChange({ ...draft, options: [...draft.options, ""] })
          }
        >
          <Plus className="size-3.5" />
          {t.addOption}
        </Button>
      </fieldset>

      <p className="text-xs text-muted-foreground">
        {builderText.markdownHint}
      </p>
    </div>
  );
}
