import { useId, type Dispatch, type SetStateAction } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDictionary } from "@/components/i18n-provider";
import type { Locale } from "@/lib/i18n";
import {
  BOOKING_EMAIL_MESSAGE_MAX_LENGTH,
  BOOKING_EMAIL_SIGNATURE_MAX_LENGTH,
  BOOKING_EMAIL_SUBJECT_MAX_LENGTH,
  type BookingEmailDraft,
  type BookingEmailText,
} from "@/lib/types";
import { AutomaticPart } from "./automatic-part";

interface EmailFieldsProps {
  draft: BookingEmailDraft;
  text: BookingEmailText;
  setText: Dispatch<SetStateAction<BookingEmailText | null>>;
  disabled: boolean;
  /** The language the email goes out in. */
  locale: Locale;
}

/** The editable parts of the email, around what the app adds itself. */
export function EmailFields({
  draft,
  text,
  setText,
  disabled,
  locale,
}: EmailFieldsProps) {
  const t = useDictionary().bookings;
  const id = useId();

  function field(name: "subject" | "message" | "signature") {
    return {
      id: `${id}-${name}`,
      value: text[name],
      disabled,
      onChange: (event: { target: { value: string } }) => {
        const { value } = event.target;
        setText((current) => current && { ...current, [name]: value });
      },
    };
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-subject`}>{t.email.subject}</Label>
        <Input
          {...field("subject")}
          maxLength={BOOKING_EMAIL_SUBJECT_MAX_LENGTH}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-message`}>{t.email.message}</Label>
        <Textarea
          {...field("message")}
          maxLength={BOOKING_EMAIL_MESSAGE_MAX_LENGTH}
          aria-describedby={`${id}-hint`}
          className="min-h-32"
        />
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {t.email.messageHint}
          {draft.status === "confirmed" &&
            !draft.meeting &&
            ` ${t.email.noMeetingUrl}`}
        </p>
      </div>
      <AutomaticPart
        draft={draft}
        locale={locale}
        included={text.includeAutomaticPart ?? true}
        disabled={disabled}
        onIncludedChange={(includeAutomaticPart) =>
          setText((current) => current && { ...current, includeAutomaticPart })
        }
      />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-signature`}>{t.email.signature}</Label>
        <Textarea
          {...field("signature")}
          maxLength={BOOKING_EMAIL_SIGNATURE_MAX_LENGTH}
          className="min-h-0"
        />
      </div>
    </div>
  );
}
