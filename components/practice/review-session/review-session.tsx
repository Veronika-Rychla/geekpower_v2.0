"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import {
  PRACTICE_RATINGS,
  type PracticeCard,
  type PracticeRating,
} from "@/lib/types";
import { CardFace } from "./card-face";
import { remaining } from "./lib";
import { RatingButtons } from "./rating-buttons";
import { useReviewQueue } from "./use-review-queue";

/** One practice session: a card at a time until the queue is empty or the user ends it. */
export function ReviewSession({
  initialQueue,
  onExit,
}: {
  initialQueue: PracticeCard[];
  onExit: () => void;
}) {
  const t = useDictionary().practice;
  const { state, revealedAt, notice, pending, reveal, rate } =
    useReviewQueue(initialQueue);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === " " || event.key === "Enter") {
        if (revealedAt) return;
        event.preventDefault();
        reveal();
      } else if (
        revealedAt &&
        PRACTICE_RATINGS.includes(Number(event.key) as PracticeRating)
      ) {
        event.preventDefault();
        rate(Number(event.key) as PracticeRating);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!state.current) {
    return (
      <div className="flex flex-col items-start gap-3">
        <h1 className="text-2xl font-semibold">{t.sessionDone}</h1>
        <p className="text-sm text-muted-foreground">
          {fill(t.sessionAnswered, { count: state.answered })}
        </p>
        <Button onClick={onExit}>{t.backToOverview}</Button>
      </div>
    );
  }

  const item = state.current;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>{item.direction === "en_cs" ? t.enCs : t.csEn}</span>
        <span className="flex items-center gap-2">
          {fill(t.left, { count: remaining(state) })}
          <Button variant="ghost" size="sm" onClick={onExit}>
            {t.endSession}
          </Button>
        </span>
      </div>
      <CardFace
        key={`${item.word.guid}-${item.direction}-${state.answered}`}
        item={item}
        revealed={!!revealedAt}
      />
      {revealedAt ? (
        <RatingButtons
          item={item}
          revealedAt={revealedAt}
          disabled={pending}
          onRate={rate}
        />
      ) : (
        <Button size="lg" onClick={reveal}>
          {t.showAnswer}
        </Button>
      )}
      {notice && (
        <p
          role="status"
          className={
            notice === "error"
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
        >
          {notice === "error" ? t.saveError : t.stale}
        </p>
      )}
      <p className="hidden text-xs text-muted-foreground sm:block">
        {t.keyboardHint}
      </p>
    </div>
  );
}
