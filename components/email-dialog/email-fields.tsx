import { useId, type ReactNode } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";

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
  /** From `useEmailDialog`. */
  form: UseFormReturn<EmailText>;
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
  form,
  disabled,
  locale,
  messageNote,
  automaticPart,
}: EmailFieldsProps) {
  const t = useDictionary().emailDialog;
  const id = useId();

  const included = useWatch({
    control: form.control,
    name: "includeAutomaticPart",
  });
  // Filled in, not only spaces; the Send button waits until both are
  const filled = (value: string) => value.trim() !== "";

  function field(
    name: "subject" | "message" | "signature",
    maxLength: number,
    required = false,
  ) {
    return {
      id: `${id}-${name}`,
      lang: locale,
      disabled,
      maxLength,
      ...form.register(name, {
        maxLength,
        validate: required ? filled : undefined,
      }),
    };
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-subject`}>{t.subject}</Label>
        <Input {...field("subject", EMAIL_SUBJECT_MAX_LENGTH, true)} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-message`}>{t.message}</Label>
        <Textarea
          {...field("message", EMAIL_MESSAGE_MAX_LENGTH, true)}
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
          included={included ?? true}
          disabled={disabled}
          checkbox={form.register("includeAutomaticPart")}
        >
          {automaticPart.content}
        </AutomaticPart>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-signature`}>{t.signature}</Label>
        <Textarea
          {...field("signature", EMAIL_SIGNATURE_MAX_LENGTH)}
          className="min-h-0"
        />
      </div>
    </div>
  );
}
