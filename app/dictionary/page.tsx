import { WordBrowser } from "@/components/words/word-browser";
import { getCurrentUser } from "@/lib/guards";
import { getLessons } from "@/lib/lessons";
import { hasTeacherAccess } from "@/lib/utils";
import { getWords } from "@/lib/words";

export default async function DictionaryPage() {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const [words, visibleLessons] = await Promise.all([
    getWords(user.organizationGuid),
    getLessons(user),
  ]);
  const lessons = visibleLessons.map((lesson) => ({
    guid: lesson.guid,
    slug: lesson.slug,
    title: lesson.displayTitle,
    courseTitle: lesson.course.title,
  }));
  // A student sees every word, but only the lessons they can open (no draft or locked lesson titles).
  const lessonGuids = new Set(lessons.map((lesson) => lesson.guid));
  const shownWords = words.map((word) =>
    word.lessonGuid && !lessonGuids.has(word.lessonGuid)
      ? { ...word, lessonGuid: null }
      : word,
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-8">
      <WordBrowser
        words={shownWords}
        lessons={lessons}
        canManage={hasTeacherAccess(user.role)}
      />
    </div>
  );
}
