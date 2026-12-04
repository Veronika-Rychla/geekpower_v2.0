import { StatTiles } from "@/components/practice/stat-tiles";
import { formatDateTime } from "@/lib/dates";
import type { Dictionary } from "@/lib/dictionary";
import { fill, type Locale } from "@/lib/i18n";
import type { PracticeStats } from "@/lib/types";

/** A student's practice on their page; null `stats`: the read failed. */
export function PracticeStatsSection({
  stats,
  t,
  locale,
}: {
  stats: PracticeStats | null;
  t: Dictionary["practice"];
  locale: Locale;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">{t.statsTitle}</h2>
      {!stats ? (
        <p className="text-sm text-muted-foreground">{t.statsError}</p>
      ) : stats.started === 0 ? (
        <p className="text-sm text-muted-foreground">{t.neverPracticed}</p>
      ) : (
        <>
          <StatTiles
            tiles={[
              { label: t.started, value: stats.started },
              { label: t.learned, value: stats.learned },
              { label: t.dueNow, value: stats.dueNow },
              {
                label: t.retention,
                value:
                  stats.retention30Days === null
                    ? "–"
                    : `${Math.round(stats.retention30Days * 100)} %`,
              },
            ]}
          />
          <p className="text-xs text-muted-foreground">
            {t.reviewsThisWeek}: {stats.reviewsLast7Days}
            {stats.lastPracticedAt &&
              ` · ${fill(t.lastPracticed, { date: formatDateTime(stats.lastPracticedAt, locale) })}`}
          </p>
        </>
      )}
    </section>
  );
}
