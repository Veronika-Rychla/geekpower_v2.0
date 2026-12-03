import { CardLink, clickableCardClassName } from "@/components/card-link";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LessonWordsDialog } from "@/components/words/lesson-words-dialog";
import { getDictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import type { LessonMeta } from "@/lib/lessons";
import type { WordView } from "@/lib/types";

/** A student's lessons in a course, each with how many sections they've finished. */
export async function StudentLessonList({
  lessons,
  wordsByLesson,
}: {
  lessons: LessonMeta[];
  /** Each lesson's words by its guid; null when they couldn't be loaded (no dictionary buttons). */
  wordsByLesson: Record<string, WordView[]> | null;
}) {
  const t = (await getDictionary()).lessons;

  return (
    <div className="flex flex-col gap-4">
      {lessons.map((lesson) => {
        const completedCount = lesson.sublessons.filter(
          (s) => s.completedAt,
        ).length;
        const words = wordsByLesson?.[lesson.guid];

        return (
          <Card key={lesson.guid} className={clickableCardClassName}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <CardTitle>
                    <CardLink href={`/lessons/${lesson.slug}`}>
                      {lesson.displayTitle}
                    </CardLink>
                  </CardTitle>
                  <CardDescription>
                    {fill(t.completed, {
                      done: completedCount,
                      total: lesson.sublessons.length,
                    })}
                  </CardDescription>
                </div>
                {words && (
                  <LessonWordsDialog
                    lessonTitle={lesson.displayTitle}
                    words={words}
                  />
                )}
              </div>
            </CardHeader>
          </Card>
        );
      })}
    </div>
  );
}
