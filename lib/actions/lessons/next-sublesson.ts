import type { CurrentUser } from "@/lib/guards";
import { getCourses } from "@/lib/lessons";

/** Where a student goes after a section: onwards within its course, then to the course page. */
export async function getNextSublessonHref(
  user: CurrentUser,
  sublessonGuid: string,
): Promise<string | null> {
  const courses = await getCourses(user);
  const course = courses.find((c) =>
    c.lessons.some((l) => l.sublessons.some((s) => s.guid === sublessonGuid)),
  );
  if (!course) {
    return null;
  }

  const { lessons } = course;
  const lessonIndex = lessons.findIndex((l) =>
    l.sublessons.some((s) => s.guid === sublessonGuid),
  );
  const { slug, sublessons } = lessons[lessonIndex];
  const next =
    sublessons[sublessons.findIndex((s) => s.guid === sublessonGuid) + 1];
  if (next) {
    return `/lessons/${slug}/${next.slug}`;
  }

  // The lesson index route resumes at the first unfinished section.
  const nextLesson = lessons
    .slice(lessonIndex + 1)
    .find((l) => l.sublessons.length > 0);
  return nextLesson ? `/lessons/${nextLesson.slug}` : `/courses/${course.slug}`;
}
