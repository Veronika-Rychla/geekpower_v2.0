import { useDictionary } from "@/components/i18n-provider";
import type { Locale } from "@/lib/i18n";
import type { BookingEmailDraft } from "@/lib/types";

/** The call link and calendar lines the app adds between the message and the signature. */
export function AutomaticPart({
  draft,
  locale,
}: {
  draft: BookingEmailDraft;
  locale: Locale;
}) {
  const t = useDictionary().bookings;
  return (
    <div className="flex flex-col gap-2 rounded-md border border-dashed border-border p-3">
      <p className="text-xs text-muted-foreground">{t.email.automatic}</p>
      <div lang={locale} className="flex flex-col gap-2">
        {draft.meeting && (
          <p className="break-all">
            {draft.meeting.label}:{" "}
            <span className="text-primary underline underline-offset-4">
              {draft.meeting.url}
            </span>
          </p>
        )}
        <p className="text-primary underline underline-offset-4">
          {draft.calendar.linkLabel}
        </p>
        <p>{draft.calendar.hint}</p>
      </div>
    </div>
  );
}
