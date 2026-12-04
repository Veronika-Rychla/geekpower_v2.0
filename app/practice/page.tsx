import { PracticeOverview } from "@/components/practice/practice-overview";
import { getDictionary } from "@/lib/dictionary";
import { getCurrentUser } from "@/lib/guards";
import { getLessons } from "@/lib/lessons";
import {
  getPracticeQueue,
  getPracticeStats,
  practiceWordScope,
} from "@/lib/practice";

/** /practice?lessons=guid,guid,none: the words of the picked lessons (default: all). */
export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ lessons?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }
  const { lessons: lessonsParam } = await searchParams;
  const picked = lessonsParam ? lessonsParam.split(",").slice(0, 500) : [];

  const data = await loadPractice(user, picked).catch((error: unknown) => {
    console.error("Practice failed to load", error);
    return null;
  });

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8">
      {data ? (
        <PracticeOverview {...data} picked={picked} />
      ) : (
        <p className="text-sm text-muted-foreground">
          {(await getDictionary()).practice.loadError}
        </p>
      )}
    </div>
  );
}

async function loadPractice(
  user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>,
  picked: string[],
) {
  const openLessons = await getLessons(user);
  const scope = practiceWordScope(
    user.organizationGuid,
    openLessons.map((lesson) => lesson.guid),
    picked,
  );
  const [queue, stats] = await Promise.all([
    getPracticeQueue(user.guid, scope),
    getPracticeStats(user.guid, user.organizationGuid),
  ]);
  const lessons = openLessons.map((lesson) => ({
    guid: lesson.guid,
    slug: lesson.slug,
    title: lesson.displayTitle,
    courseTitle: lesson.course.title,
  }));
  return { queue, stats, lessons };
}
