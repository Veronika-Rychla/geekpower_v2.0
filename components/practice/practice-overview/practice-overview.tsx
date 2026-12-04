"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useDictionary, useLocale } from "@/components/i18n-provider";
import { ReviewSession } from "@/components/practice/review-session";
import { StatTiles } from "@/components/practice/stat-tiles";
import type { LessonOption } from "@/components/words/types";
import { formatDateTime } from "@/lib/dates";
import { fill } from "@/lib/i18n";
import type { PracticeCard, PracticeStats } from "@/lib/types";
import { LessonFilter } from "./lesson-filter";

interface PracticeOverviewProps {
  queue: PracticeCard[];
  stats: PracticeStats;
  lessons: LessonOption[];
  /** The lesson filter's values from the URL. */
  picked: string[];
}

/** /practice: what's due, the lesson filter and the start button; then the session itself. */
export function PracticeOverview({
  queue,
  stats,
  lessons,
  picked,
}: PracticeOverviewProps) {
  const t = useDictionary().practice;
  const locale = useLocale();
  const router = useRouter();
  const [session, setSession] = useState<PracticeCard[] | null>(null);

  if (session) {
    return (
      <ReviewSession
        initialQueue={session}
        onExit={() => {
          setSession(null);
          router.refresh();
        }}
      />
    );
  }

  const newCount = queue.filter((item) => item.card === null).length;
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{t.title}</h1>
        <p className="text-sm text-muted-foreground">{t.intro}</p>
      </header>
      <LessonFilter lessons={lessons} picked={picked} />
      <StatTiles
        tiles={[
          { label: t.due, value: queue.length - newCount },
          { label: t.new, value: newCount },
          { label: t.learned, value: stats.learned },
          { label: t.reviewsThisWeek, value: stats.reviewsLast7Days },
        ]}
      />
      {queue.length > 0 ? (
        <Button
          size="lg"
          className="self-start"
          onClick={() => setSession(queue)}
        >
          {t.start}
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">
          {stats.started === 0 ? t.noWords : t.allDone}
          {stats.started > 0 &&
            stats.nextDueAt &&
            ` ${fill(t.nextReview, { date: formatDateTime(stats.nextDueAt, locale) })}`}
        </p>
      )}
    </>
  );
}
