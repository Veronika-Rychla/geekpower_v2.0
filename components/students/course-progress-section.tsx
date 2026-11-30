import { Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LessonProgressCard } from "@/components/students/lesson-progress-card";
import { unlockCourse } from "@/lib/actions";
import { formatDateTime } from "@/lib/dates";
import type { Dictionary } from "@/lib/dictionary";
import { fill, type Locale } from "@/lib/i18n";
import type { StudentCourseDetail } from "@/lib/lessons";

interface CourseProgressSectionProps {
  course: StudentCourseDetail;
  studentGuid: string;
  t: Dictionary["students"];
  locale: Locale;
}

/** One course on a student's page: unlock the course first, then its lessons. */
export function CourseProgressSection({
  course,
  studentGuid,
  t,
  locale,
}: CourseProgressSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-lg font-semibold">{course.title}</h2>
          {course.unlocked ? (
            course.unlockedAt && (
              <p className="text-xs text-muted-foreground">
                {fill(t.courseUnlockedAt, {
                  date: formatDateTime(course.unlockedAt, locale),
                })}
              </p>
            )
          ) : (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Lock className="size-3.5" /> {t.courseLocked}
            </p>
          )}
        </div>
        {!course.unlocked && (
          <form action={unlockCourse.bind(null, studentGuid, course.guid)}>
            <Button type="submit" size="sm">
              {t.unlockCourse}
            </Button>
          </form>
        )}
      </div>
      {course.lessons.map((lesson) => (
        <LessonProgressCard
          key={lesson.guid}
          lesson={lesson}
          courseUnlocked={course.unlocked}
          studentGuid={studentGuid}
          t={t}
          locale={locale}
        />
      ))}
    </section>
  );
}
