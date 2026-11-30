import { useEffect, useEffectEvent, useState, useTransition } from "react";

import { useDictionary } from "@/components/i18n-provider";
import type { EmailText } from "@/lib/types";
import { isSameText } from "./lib";

type Failure = { success: false; error: string };

interface Options<Draft extends { text: EmailText }> {
  load: () => Promise<{ success: true; draft: Draft } | Failure>;
  send: (text: Draft["text"]) => Promise<{ success: true } | Failure>;
  /** Shown when sending throws. */
  sendFailed: string;
  /** Opens the dialog as soon as it appears, with no trigger click. */
  defaultOpen?: boolean;
  /** Runs when the dialog closes, whether or not the email was sent. */
  onClose?: () => void;
}

/** The dialog's state: loads the draft on opening, keeps the user's edits and sends them. */
export function useEmailDialog<Draft extends { text: EmailText }>({
  load,
  send,
  sendFailed,
  defaultOpen = false,
  onClose,
}: Options<Draft>) {
  const t = useDictionary().emailDialog;
  const [open, setOpen] = useState(defaultOpen);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [text, setText] = useState<Draft["text"] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [isLoading, startLoading] = useTransition();
  const [isSending, startSending] = useTransition();

  function loadDraft() {
    startLoading(async () => {
      try {
        const result = await load();
        if (!result.success) {
          setError(result.error);
          return;
        }
        setDraft(result.draft);
        // Untouched text follows the latest draft (it may have changed); edits stay
        setText((current) =>
          current && draft && !isSameText(current, draft.text)
            ? current
            : result.draft.text,
        );
      } catch {
        setError(t.loadFailed);
      }
    });
  }

  const loadOnMount = useEffectEvent(() => {
    if (defaultOpen) loadDraft();
  });
  useEffect(() => loadOnMount(), []);

  function close() {
    setOpen(false);
    onClose?.();
  }

  function handleOpenChange(next: boolean) {
    // An email on its way can't be called back, so the dialog waits for the answer
    if (isSending) return;
    if (!next) return close();
    setOpen(true);
    if (isLoading) return;
    setError(null);
    loadDraft();
  }

  function sendEmail(email: Draft["text"]) {
    setError(null);
    startSending(async () => {
      try {
        const result = await send(email);
        if (result.success) {
          setSent(true);
          close();
        } else {
          setError(result.error);
        }
      } catch {
        setError(sendFailed);
      }
    });
  }

  return {
    open,
    handleOpenChange,
    draft,
    text,
    patchText: (changes: Partial<Draft["text"]>) =>
      setText((current) => current && { ...current, ...changes }),
    resetText: () => {
      if (draft) setText(draft.text);
    },
    error,
    sent,
    isLoading,
    isSending,
    send: sendEmail,
  };
}
