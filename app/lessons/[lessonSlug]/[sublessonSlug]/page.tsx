import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/guards";
import { hasTeacherAccess } from "@/lib/utils";
import { compileSection } from "@/components/lessons/compile-section";
import { CompleteSectionForm } from "@/components/lessons/complete-section-form";
import { TeacherBar } from "@/components/lessons/teacher-bar";
import { isResponseCorrect } from "@/lib/quizzes";
import { getInteractions, getLesson, getSublessonBody } from "@/lib/lessons";
import { getDictionary } from "@/lib/dictionary";

export default async function SublessonPage({
  params,
}: PageProps<"/lessons/[lessonSlug]/[sublessonSlug]">) {
  const { lessonSlug, sublessonSlug } = await params;

  const user = await getCurrentUser();
  if (!user) {
    return null;
  }
  const isTeacher = hasTeacherAccess(user.role);

  const lesson = await getLesson(user, lessonSlug);
  const sublesson = lesson?.sublessons.find((s) => s.slug === sublessonSlug);
  if (!lesson || !sublesson) {
    notFound();
  }

  const [source, interactions, dictionary] = await Promise.all([
    getSublessonBody(user.organizationGuid, sublesson.guid),
    getInteractions(user.guid, sublesson.guid),
    getDictionary(),
  ]);
  const t = dictionary.lessons;
  if (source === null) {
    notFound();
  }

  const { content, quizzes } = await compileSection(
    source,
    sublesson.guid,
    interactions,
  );
  const allQuizzesCorrect = quizzes.every((quiz) =>
    isResponseCorrect(interactions[quiz.id]?.response),
  );

  return (
    <article className="prose prose-invert w-full max-w-3xl px-4 py-10 sm:px-8 sm:py-16">
      {isTeacher && <TeacherBar sublesson={sublesson} t={t} />}
      {content}
      {!isTeacher && (
        <CompleteSectionForm
          sublesson={sublesson}
          allQuizzesCorrect={allQuizzesCorrect}
          t={t}
        />
      )}
    </article>
  );
}
