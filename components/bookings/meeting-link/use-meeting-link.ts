import { useState, useTransition, type SubmitEvent } from "react";

import { setMeetingUrl } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";

export function useMeetingLink(url: string | null) {
  const t = useDictionary().bookings.meetingLink;
  // null while not editing
  const [value, setValue] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function edit() {
    setError(null);
    setValue(url ?? "");
  }

  function cancel() {
    setError(null);
    setValue(null);
  }

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(t.copyFailed);
    }
  }

  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (value === null) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await setMeetingUrl(value);
        if (result.success) {
          setValue(null);
        } else {
          setError(result.error);
        }
      } catch {
        setError(t.saveFailed);
      }
    });
  }

  return {
    value,
    setValue,
    copied,
    error,
    isPending,
    edit,
    cancel,
    copy,
    save,
  };
}
