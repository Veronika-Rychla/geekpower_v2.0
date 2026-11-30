import "server-only";

import type {
  BookingEmailDraft,
  EmailText,
  InviteEmailDraft,
} from "@/lib/types";
import { emails } from "./catalog";
import { bookingPageLink, setPasswordLink } from "./links";
import { senderAddress } from "./senders";
import type { EmailContent } from "./types";
import type { InviteInput } from "./kinds/invite";
import type { BookingStatusInput } from "./kinds/booking-status";
import { textsFor } from "./kinds/common";

// The editable emails, as they'd go out unedited, for a dialog to show and rewrite.

const textOf = ({ subject, message, signature }: EmailContent): EmailText => ({
  subject,
  message,
  signature: signature ?? "",
});

export function inviteDraft(
  name: "teacherInvite" | "studentInvite",
  input: Omit<InviteInput, "token">,
): InviteEmailDraft {
  const { address, fallback } = senderAddress(emails[name].from, input.author);
  return {
    text: textOf(emails[name].build({ ...input, token: null })),
    linkPreview: `${setPasswordLink("")}…`,
    expires: textsFor(input.locale).common.linkExpires,
    from: address,
    fromFallback: fallback,
  };
}

export function bookingStatusDraft(
  input: BookingStatusInput,
): BookingEmailDraft {
  const { booking, status, meetingUrl } = input;
  const text = textOf(emails.bookingStatus.build(input));
  if (status !== "confirmed") {
    return { status, text, bookLink: bookingPageLink(booking.locale) };
  }
  const e = textsFor(booking.locale).bookingStatus;
  return {
    status,
    text,
    meeting: meetingUrl ? { label: e.joinCall, url: meetingUrl } : null,
    calendar: { linkLabel: e.addToCalendar, hint: e.calendarHint },
  };
}
