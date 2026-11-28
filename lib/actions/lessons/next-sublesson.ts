import type { CurrentUser } from "@/lib/guards";
import { getLessons } from "@/lib/lessons";

export async function getNextSublessonHref(
  user: CurrentUser,
  sublessonGuid: string,
): Promise<string | null> {
  const lessons = await getLessons(user);
  const lessonIndex = lessons.findIndex((l) =>
    l.sublessons.some((s) => s.guid === sublessonGuid),
  );
  if (lessonIndex === -1) {
    return null;
  }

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
  return nextLesson ? `/lessons/${nextLesson.slug}` : null;
}
