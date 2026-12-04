"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { reviewWord } from "@/lib/actions";
import { nowIso } from "@/lib/dates";
import type { PracticeCard, PracticeRating } from "@/lib/types";
import { advance, startQueue } from "./lib";

/** The session's queue, whether the answer is shown, and saving each rating. */
export function useReviewQueue(initialQueue: PracticeCard[]) {
  const [state, setState] = useState(() => startQueue(initialQueue));
  /** When the answer was revealed (it dates the buttons' previews), or null while hidden. */
  const [revealedAt, setRevealedAt] = useState<string | null>(null);
  const [notice, setNotice] = useState<"stale" | "error" | null>(null);
  const [pending, startTransition] = useTransition();
  const shownAt = useRef(0);

  // Times each answer from when its card appeared (the first one: on mount).
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  const reveal = () => {
    if (state.current && !revealedAt) setRevealedAt(nowIso());
  };

  const rate = (rating: PracticeRating) => {
    const item = state.current;
    if (!item || !revealedAt || pending) return;
    startTransition(async () => {
      try {
        const result = await reviewWord({
          wordGuid: item.word.guid,
          direction: item.direction,
          rating,
          durationMs: Date.now() - shownAt.current,
        });
        const updated =
          "card" in result ? { ...item, card: result.card } : null;
        setNotice(updated ? null : "stale");
        setState((current) => advance(current, updated, Date.now()));
        setRevealedAt(null);
        shownAt.current = Date.now();
      } catch {
        setNotice("error");
      }
    });
  };

  return { state, revealedAt, notice, pending, reveal, rate };
}
