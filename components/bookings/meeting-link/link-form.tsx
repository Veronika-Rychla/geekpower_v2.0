import { useId, type SubmitEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { MEETING_URL_MAX_LENGTH } from "@/lib/types";

interface LinkFormProps {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onCancel: () => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}

export function LinkForm({
  value,
  disabled,
  onChange,
  onCancel,
  onSubmit,
}: LinkFormProps) {
  const dictionary = useDictionary();
  const t = dictionary.bookings.meetingLink;
  const id = useId();
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{t.title}</Label>
      <Input
        id={id}
        autoFocus
        inputMode="url"
        placeholder="https://meet.google.com/abc-defg-hij"
        maxLength={MEETING_URL_MAX_LENGTH}
        value={value}
        disabled={disabled}
        aria-describedby={`${id}-hint`}
        onChange={(event) => onChange(event.target.value)}
      />
      <p id={`${id}-hint`} className="text-xs text-muted-foreground">
        {t.hint}
      </p>
      <div className="flex justify-end gap-1.5">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={onCancel}
        >
          {dictionary.common.cancel}
        </Button>
        <Button type="submit" size="sm" disabled={disabled}>
          {disabled ? dictionary.common.saving : dictionary.common.save}
        </Button>
      </div>
    </form>
  );
}
