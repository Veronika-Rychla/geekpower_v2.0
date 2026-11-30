import { Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { unlockLesson } from "@/lib/actions";
import { formatDateTime } from "@/lib/dates";
import type { Dictionary } from "@/lib/dictionary";
import { fill, type Locale } from "@/lib/i18n";
import type { StudentLessonDetail } from "@/lib/lessons";
import { SectionProgressList } from "./section-progress-list";

interface LessonProgressCardProps {
  lesson: StudentLessonDetail;
  /** Lessons of a locked course can't be unlocked yet. */
  courseUnlocked: boolean;
  studentGuid: string;
  t: Dictionary["students"];
  locale: Locale;
}

/** One lesson on a student's page: an unlock button, or what they've finished. */
export function LessonProgressCard({
  lesson,
  courseUnlocked,
  studentGuid,
  t,
  locale,
}: LessonProgressCardProps) {
  const completedCount = lesson.sublessons.filter((s) => s.completedAt).length;

  return (
    <Card key={lesson.guid}>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>{lesson.displayTitle}</CardTitle>
          {!lesson.unlocked && courseUnlocked && (
            <form action={unlockLesson.bind(null, studentGuid, lesson.guid)}>
              <Button type="submit" size="sm" variant="outline">
                {t.unlock}
              </Button>
            </form>
          )}
        </div>
        <CardDescription>
          {lesson.unlocked ? (
            <>
              {fill(t.sectionsCompleted, {
                done: completedCount,
                total: lesson.sublessons.length,
              })}
              {lesson.unlockedAt && (
                <span className="text-xs text-muted-foreground">
                  {fill(t.unlockedAt, {
                    date: formatDateTime(lesson.unlockedAt, locale),
                  })}
                </span>
              )}
            </>
          ) : (
            <span className="flex items-center gap-1.5">
              <Lock className="size-3.5" /> {t.locked}
            </span>
          )}
        </CardDescription>
      </CardHeader>
      {lesson.unlocked && (
        <SectionProgressList sublessons={lesson.sublessons} locale={locale} />
      )}
    </Card>
  );
}
