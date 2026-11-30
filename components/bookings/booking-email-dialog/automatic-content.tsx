import type { BookingEmailDraft } from "@/lib/types";
import { cn } from "@/lib/utils";

const LINK_STYLE = "text-primary underline underline-offset-4";

/**
 * What the app adds to a booking email: the call link and calendar lines of a
 * confirmation, or the other emails' link to the booking page.
 */
export function AutomaticContent({ draft }: { draft: BookingEmailDraft }) {
  if (draft.status !== "confirmed") {
    return <p className={cn("break-all", LINK_STYLE)}>{draft.bookLink}</p>;
  }
  return (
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
  );
}
