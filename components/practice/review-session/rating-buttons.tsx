"use client";

import { Button } from "@/components/ui/button";
import { useDictionary, useLocale } from "@/components/i18n-provider";
import { formatInterval } from "@/lib/dates";
import { cardKey, previewDues } from "@/lib/practice/scheduler";
import {
  PRACTICE_RATINGS,
  type PracticeCard,
  type PracticeRating,
} from "@/lib/types";

const VARIANTS = {
  1: "destructive",
  2: "outline",
  3: "default",
  4: "secondary",
} as const;

/** Again / Hard / Good / Easy, each with when the card would come back. */
export function RatingButtons({
  item,
  revealedAt,
  disabled,
  onRate,
}: {
  item: PracticeCard;
  revealedAt: string;
  disabled: boolean;
  onRate: (rating: PracticeRating) => void;
}) {
  const t = useDictionary().practice;
  const locale = useLocale();
  const dues = previewDues(
    cardKey(item.word.guid, item.direction),
    item.card,
    revealedAt,
  );

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {PRACTICE_RATINGS.map((rating) => (
        <Button
          key={rating}
          variant={VARIANTS[rating]}
          size="lg"
          disabled={disabled}
          onClick={() => onRate(rating)}
          className="h-auto flex-col gap-0 py-2"
        >
          <span>{t.ratings[rating]}</span>
          <span className="text-xs font-normal opacity-75">
            {formatInterval(revealedAt, dues[rating], locale)}
          </span>
        </Button>
      ))}
    </div>
  );
}
