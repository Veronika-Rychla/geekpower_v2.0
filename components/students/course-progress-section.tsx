import { ChevronDown, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LessonProgressCard } from "@/components/students/lesson-progress-card";
import { unlockCourse } from "@/lib/actions";
import { formatDateTime } from "@/lib/dates";
import type { Dictionary } from "@/lib/dictionary";
import { fill, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { StudentCourseDetail } from "@/lib/lessons";

interface CourseProgressSectionProps {
  course: StudentCourseDetail;
  studentGuid: string;
  t: Dictionary["students"];
  locale: Locale;
}

const BOX =
  "rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10";

/**
 * One course on a student's page. Locked, it shows only the unlock button;
 * unlocked, it's a box that expands to its lessons.
 */
export function CourseProgressSection({
  course,
  studentGuid,
  t,
  locale,
}: CourseProgressSectionProps) {
  if (!course.unlocked) {
    return (
      <section className={cn(BOX, "flex items-center justify-between gap-4")}>
        <div className="flex flex-col gap-0.5">
          <h2 className="text-lg font-semibold">{course.title}</h2>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Lock className="size-3.5" /> {t.courseLocked}
          </p>
        </div>
        <form action={unlockCourse.bind(null, studentGuid, course.guid)}>
          <Button type="submit" size="sm">
            {t.unlockCourse}
          </Button>
        </form>
      </section>
    );
  }

  const unlockedCount = course.lessons.filter((l) => l.unlocked).length;

  return (
    <details className={cn(BOX, "group")}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 select-none [&::-webkit-details-marker]:hidden">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-lg font-semibold">{course.title}</h2>
          <p className="text-xs text-muted-foreground">
            {fill(t.lessonsUnlocked, {
              unlocked: unlockedCount,
              total: course.lessons.length,
            })}
            {course.unlockedAt &&
              ` · ${fill(t.courseUnlockedAt, {
                date: formatDateTime(course.unlockedAt, locale),
              })}`}
          </p>
        </div>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-4 flex flex-col gap-4">
        {course.lessons.map((lesson) => (
          <LessonProgressCard
            key={lesson.guid}
            lesson={lesson}
            studentGuid={studentGuid}
            t={t}
            locale={locale}
          />
        ))}
      </div>
    </details>
  );
}
