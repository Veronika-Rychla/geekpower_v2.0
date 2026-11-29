import Link from "next/link";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import type { LessonMeta } from "@/lib/lessons";

/** A student's lessons in a course, each with how many sections they've finished. */
export async function StudentLessonList({
  lessons,
}: {
  lessons: LessonMeta[];
}) {
  const t = (await getDictionary()).lessons;

  return (
    <div className="flex flex-col gap-4">
      {lessons.map((lesson) => {
        const completedCount = lesson.sublessons.filter(
          (s) => s.completedAt,
        ).length;

        return (
          <Link key={lesson.guid} href={`/lessons/${lesson.slug}`}>
            <Card className="transition-colors hover:bg-muted">
              <CardHeader>
                <CardTitle>{lesson.displayTitle}</CardTitle>
                <CardDescription>
                  {fill(t.completed, {
                    done: completedCount,
                    total: lesson.sublessons.length,
                  })}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
