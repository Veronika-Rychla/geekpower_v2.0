import { useState, useTransition } from "react";

import { getBookingEmailDraft, setBookingStatus } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";
import type {
  BookingEmailDraft,
  BookingEmailStatus,
  BookingEmailText,
} from "@/lib/types";
import { isSameText } from "./lib";

/** The dialog's state: loads the draft on opening, keeps the teacher's edits and sends them. */
export function useBookingEmail(guid: string, status: BookingEmailStatus) {
  const t = useDictionary().bookings;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<BookingEmailDraft | null>(null);
  const [text, setText] = useState<BookingEmailText | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, startLoading] = useTransition();
  const [isSending, startSending] = useTransition();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next || isLoading) return;

    setError(null);
    startLoading(async () => {
      try {
        const result = await getBookingEmailDraft(guid, status);
        if (!result.success) {
          setError(result.error);
          return;
        }
        setDraft(result.draft);
        // Untouched text follows the latest draft (the call link may have changed); edits stay
        setText((current) =>
          current && draft && !isSameText(current, draft.text)
            ? current
            : result.draft.text,
        );
      } catch {
        setError(t.email.loadFailed);
      }
    });
  }

  function send(email: BookingEmailText) {
    setError(null);
    startSending(async () => {
      try {
        const result = await setBookingStatus(guid, status, email);
        if (result.success) {
          setOpen(false);
        } else {
          setError(result.error);
        }
      } catch {
        setError(t.email[status].sendFailed);
      }
    });
  }

  return {
    open,
    handleOpenChange,
    draft,
    text,
    setText,
    error,
    isLoading,
    isSending,
    send,
  };
}
