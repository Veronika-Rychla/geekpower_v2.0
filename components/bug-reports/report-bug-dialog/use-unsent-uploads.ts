import { useEffect, useRef } from "react";

import { discardBugScreenshots } from "@/lib/actions";

function discard(urls: string[]) {
  if (urls.length === 0) return;
  // Best effort: a failure only leaves an unused image behind
  discardBugScreenshots(urls).catch(console.error);
}

/**
 * The screenshots uploaded but not (yet) sent in a report. They're deleted from Cloudinary
 * when removed, or when the form closes unsent, including uploads that finish after that.
 */
export function useUnsentUploads() {
  const unsent = useRef(new Set<string>());
  const closed = useRef(false);
  const sent = useRef(false);

  useEffect(() => {
    closed.current = false;
    const urls = unsent.current;
    return () => {
      closed.current = true;
      if (!sent.current) discard([...urls]);
      urls.clear();
    };
  }, []);

  return {
    /** An upload finished: keep it, or delete it right away if the form has closed. */
    uploaded(url: string) {
      if (closed.current) discard([url]);
      else unsent.current.add(url);
    },
    /** The user removed it from the form. */
    removed(url: string) {
      unsent.current.delete(url);
      discard([url]);
    },
    /** The report was sent with these: keep them. */
    markSent() {
      sent.current = true;
    },
  };
}
