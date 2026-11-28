import { useId } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";

interface ConfirmPhraseFieldProps {
  /** What has to be typed. */
  phrase: string;
  typed: string;
  confirmed: boolean;
  onType: (typed: string) => void;
  onEnter: () => void;
}

export function ConfirmPhraseField(props: ConfirmPhraseFieldProps) {
  const { phrase, typed, confirmed } = props;
  const confirmInputId = useId();
  const t = useDictionary();

  return (
    <div className="flex flex-col gap-2">
      <Label
        htmlFor={confirmInputId}
        className="block cursor-text leading-normal font-normal select-text"
      >
        {t.deleteDialog.typeToConfirm}{" "}
        <code className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-foreground">
          {phrase}
        </code>
      </Label>
      <Input
        id={confirmInputId}
        value={typed}
        onChange={(event) => props.onType(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") props.onEnter();
        }}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={typed !== "" && !confirmed}
      />
    </div>
  );
}
