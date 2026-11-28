import type { ReactNode } from "react";
import { Check, X } from "lucide-react";

import { cn } from "@/lib/utils";

interface OptionButtonProps {
  content: ReactNode;
  isSelected: boolean;
  submitted: boolean;
  correct: boolean | null;
  disabled: boolean;
  onSelect: () => void;
}

export function OptionButton(props: OptionButtonProps) {
  const { isSelected, submitted, correct } = props;
  const showCorrect = submitted && correct && isSelected;
  const showIncorrect = submitted && !correct && isSelected;

  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onSelect}
      className={cn(
        "flex items-center gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors disabled:pointer-events-none",
        !submitted && isSelected && "border-primary bg-primary/10",
        !submitted && !isSelected && "border-input hover:bg-muted",
        showCorrect &&
          "border-green-500 bg-green-500/10 text-green-600 dark:text-green-400",
        showIncorrect &&
          "border-destructive bg-destructive/10 text-destructive",
        submitted && !isSelected && "opacity-60",
      )}
    >
      {showCorrect && <Check className="size-4 shrink-0" />}
      {showIncorrect && <X className="size-4 shrink-0" />}
      <span>{props.content}</span>
    </button>
  );
}
