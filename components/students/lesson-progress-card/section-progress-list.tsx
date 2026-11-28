import { CheckCircle2, Circle } from "lucide-react";

import { formatDateTime } from "@/lib/dates";
import type { Locale } from "@/lib/i18n";
import type { SublessonMeta } from "@/lib/lessons";

export function SectionProgressList({
  sublessons,
  locale,
}: {
  sublessons: SublessonMeta[];
  locale: Locale;
}) {
  return (
    <div className="flex flex-col gap-1.5 px-6 pb-6">
      {sublessons.map((sublesson) => (
        <div key={sublesson.guid} className="flex items-center gap-2 text-sm">
          {sublesson.completedAt ? (
            <CheckCircle2 className="size-3.5 shrink-0 text-green-500" />
          ) : (
            <Circle className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <span
            className={sublesson.completedAt ? "" : "text-muted-foreground"}
          >
            {sublesson.displayTitle}
          </span>
          {sublesson.completedAt && (
            <span className="text-xs text-muted-foreground">
              · {formatDateTime(sublesson.completedAt, locale)}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
