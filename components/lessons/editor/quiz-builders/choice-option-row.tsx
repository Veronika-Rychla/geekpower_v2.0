import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { optionId } from "@/lib/quizzes";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";

interface ChoiceOptionRowProps {
  idPrefix: string;
  index: number;
  option: string;
  isCorrect: boolean;
  canRemove: boolean;
  onCorrect: () => void;
  onChange: (text: string) => void;
  onRemove: () => void;
}

/** One answer: the "correct" radio, its text and a remove button. */
export function ChoiceOptionRow(props: ChoiceOptionRowProps) {
  const { idPrefix, option, isCorrect, canRemove } = props;
  const t = useDictionary().quizBuilder.choice;
  const id = optionId(props.index).toUpperCase();

  return (
    <div className="flex items-center gap-2">
      <input
        type="radio"
        name={`${idPrefix}-correct`}
        className="size-4 shrink-0 accent-primary"
        aria-label={fill(t.optionCorrect, { id })}
        checked={isCorrect}
        onChange={props.onCorrect}
      />
      <Input
        aria-label={fill(t.option, { id })}
        placeholder={fill(t.option, { id })}
        value={option}
        onChange={(event) => props.onChange(event.target.value)}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={fill(t.removeOption, { id })}
        disabled={!canRemove}
        onClick={props.onRemove}
      >
        <X className="size-3.5" />
      </Button>
    </div>
  );
}
