import { useEffect, useEffectEvent, useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { useDictionary } from "@/components/i18n-provider";
import type { EmailText } from "@/lib/types";

type Failure = { success: false; error: string };

interface Options<Draft extends { text: EmailText }> {
  load: () => Promise<{ success: true; draft: Draft } | Failure>;
  send: (text: EmailText) => Promise<{ success: true } | Failure>;
  /** Shown when sending throws. */
  sendFailed: string;
  /** Opens the dialog as soon as it appears, with no trigger click. */
  defaultOpen?: boolean;
  /** Runs when the dialog closes, whether or not the email was sent. */
  onClose?: () => void;
}

const EMPTY: EmailText = {
  subject: "",
  message: "",
  signature: "",
  includeAutomaticPart: true,
};

/**
 * The dialog's state: loads the draft on opening into a form, keeps the user's edits
 * and sends them.
 */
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
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [isLoading, startLoading] = useTransition();
  const form = useForm<EmailText>({ mode: "onChange", defaultValues: EMPTY });
  const isSending = form.formState.isSubmitting;

  function loadDraft() {
    startLoading(async () => {
      try {
        const result = await load();
        if (!result.success) {
          setError(result.error);
          return;
        }
        setDraft(result.draft);
        // Untouched fields follow the latest draft (it may have changed); edits stay
        const { text } = result.draft;
        form.reset(
          { ...text, includeAutomaticPart: text.includeAutomaticPart ?? true },
          { keepDirtyValues: true, keepDirty: true },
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

  async function sendEmail(text: EmailText) {
    setError(null);
    try {
      const result = await send(text);
      if (!result.success) return setError(result.error);
      setSent(true);
      close();
    } catch {
      setError(sendFailed);
    }
  }

  return {
    open,
    handleOpenChange,
    draft,
    form,
    /** Back to the draft's text. */
    resetText: () => form.reset(),
    error,
    sent,
    isLoading,
    isSending,
    send: form.handleSubmit(sendEmail),
  };
}
