import { useState } from "react";

import { setMeetingUrl } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";

export function useMeetingLink() {
  const t = useDictionary().bookings.meetingLink;
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function edit() {
    setError(null);
    setEditing(true);
  }

  function cancel() {
    setError(null);
    setEditing(false);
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

  async function save(url: string) {
    setError(null);
    try {
      const result = await setMeetingUrl(url);
      if (result.success) {
        setEditing(false);
      } else {
        setError(result.error);
      }
    } catch {
      setError(t.saveFailed);
    }
  }

  return { editing, copied, error, edit, cancel, copy, save };
}
