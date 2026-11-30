import { useId, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDictionary } from "@/components/i18n-provider";
import type { Locale } from "@/lib/i18n";
import {
  EMAIL_MESSAGE_MAX_LENGTH,
  EMAIL_SIGNATURE_MAX_LENGTH,
  EMAIL_SUBJECT_MAX_LENGTH,
  type EmailText,
} from "@/lib/types";
import { AutomaticPart } from "./automatic-part";

interface EmailFieldsProps {
  text: EmailText;
  onChange: (changes: Partial<EmailText>) => void;
  disabled: boolean;
  /** The language the email goes out in. */
  locale: Locale;
  /** Added after the hint under the message. */
  messageNote?: string;
  /** What the app adds between the message and the signature. */
  automaticPart?: { label: string; content: ReactNode };
}

/** The editable parts of the email, around what the app adds itself. */
export function EmailFields({
  text,
  onChange,
  disabled,
  locale,
  messageNote,
  automaticPart,
}: EmailFieldsProps) {
  const t = useDictionary().emailDialog;
  const id = useId();

  function field(name: "subject" | "message" | "signature") {
    return {
      id: `${id}-${name}`,
      lang: locale,
      value: text[name],
      disabled,
      onChange: (event: { target: { value: string } }) =>
        onChange({ [name]: event.target.value }),
    };
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-subject`}>{t.subject}</Label>
        <Input {...field("subject")} maxLength={EMAIL_SUBJECT_MAX_LENGTH} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-message`}>{t.message}</Label>
        <Textarea
          {...field("message")}
          maxLength={EMAIL_MESSAGE_MAX_LENGTH}
          aria-describedby={`${id}-hint`}
          className="min-h-32"
        />
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {t.messageHint}
          {messageNote && ` ${messageNote}`}
        </p>
      </div>
      {automaticPart && (
        <AutomaticPart
          label={automaticPart.label}
          locale={locale}
          included={text.includeAutomaticPart ?? true}
          disabled={disabled}
          onIncludedChange={(includeAutomaticPart) =>
            onChange({ includeAutomaticPart })
          }
        >
          {automaticPart.content}
        </AutomaticPart>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-signature`}>{t.signature}</Label>
        <Textarea
          {...field("signature")}
          maxLength={EMAIL_SIGNATURE_MAX_LENGTH}
          className="min-h-0"
        />
      </div>
    </div>
  );
}
