import { useId } from "react";

import { useDictionary } from "@/components/i18n-provider";
import type { Locale } from "@/lib/i18n";
import type { BookingEmailDraft } from "@/lib/types";
import { cn } from "@/lib/utils";

const LINK_STYLE = "text-primary underline underline-offset-4";

interface AutomaticPartProps {
  draft: BookingEmailDraft;
  locale: Locale;
  /** The checkbox: unticked leaves this part out of the email. */
  included: boolean;
  disabled: boolean;
  onIncludedChange: (included: boolean) => void;
}

/**
 * What the app adds between the message and the signature: the call link and calendar
 * lines of a confirmation, or the other emails' link to the booking page.
 */
export function AutomaticPart({
  draft,
  locale,
  included,
  disabled,
  onIncludedChange,
}: AutomaticPartProps) {
  const t = useDictionary().bookings;
  const id = useId();
  return (
    <div className="flex items-start gap-2">
      <input
        id={id}
        type="checkbox"
        className="mt-3 size-4 shrink-0 accent-primary"
        checked={included}
        disabled={disabled}
        onChange={(event) => onIncludedChange(event.target.checked)}
      />
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-2 rounded-md border border-dashed border-border p-3",
          !included && "opacity-50",
        )}
      >
        <label htmlFor={id} className="text-xs text-muted-foreground">
          {t.email[draft.status].automatic}
        </label>
        <div lang={locale} className="flex flex-col gap-2">
          {draft.status === "confirmed" ? (
            <>
              {draft.meeting && (
                <p className="break-all">
                  {draft.meeting.label}:{" "}
                  <span className={LINK_STYLE}>{draft.meeting.url}</span>
                </p>
              )}
              <p className={LINK_STYLE}>{draft.calendar.linkLabel}</p>
              <p>{draft.calendar.hint}</p>
            </>
          ) : (
            <p className={cn("break-all", LINK_STYLE)}>{draft.bookLink}</p>
          )}
        </div>
      </div>
    </div>
  );
}
