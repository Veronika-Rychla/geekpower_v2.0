import Link from "next/link";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import type { CourseMeta } from "@/lib/lessons";

/** A student's courses, each with how many of its unlocked sections they've finished. */
export async function CourseList({ courses }: { courses: CourseMeta[] }) {
  const dictionary = await getDictionary();
  const t = dictionary.courses;

  return (
    <>
      <h1 className="text-2xl font-semibold">{t.title}</h1>
      <div className="flex flex-col gap-4">
        {courses.map((course) => {
          const sections = course.lessons.flatMap((l) => l.sublessons);

          return (
            <Link key={course.guid} href={`/courses/${course.slug}`}>
              <Card className="transition-colors hover:bg-muted">
                <CardHeader>
                  <CardTitle>{course.title}</CardTitle>
                  {course.description && (
                    <CardDescription className="whitespace-pre-line">
                      {course.description}
                    </CardDescription>
                  )}
                  <CardDescription>
                    {fill(dictionary.lessons.completed, {
                      done: sections.filter((s) => s.completedAt).length,
                      total: sections.length,
                    })}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
        {courses.length === 0 && (
          <p className="text-sm text-muted-foreground">{t.noneUnlocked}</p>
        )}
      </div>
    </>
  );
}
