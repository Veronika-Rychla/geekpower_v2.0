import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/guards";
import { hasTeacherAccess } from "@/lib/utils";
import { SectionLayout } from "@/components/sections/section-layout";
import { getDictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import { getLesson } from "@/lib/lessons";

export default async function LessonLayout({
  children,
  params,
}: LayoutProps<"/lessons/[lessonSlug]">) {
  const { lessonSlug } = await params;

  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const lesson = await getLesson(user, lessonSlug);
  if (!lesson) {
    notFound();
  }

  const t = (await getDictionary()).courses;
  const { course } = lesson;

  return (
    <SectionLayout
      back={{
        href: `/courses/${course.slug}`,
        label: fill(t.backToCourse, { course: course.title }),
      }}
      basePath={`/lessons/${lesson.slug}`}
      title={lesson.displayTitle}
      sections={lesson.sublessons}
      showProgress={!hasTeacherAccess(user.role)}
    >
      {children}
    </SectionLayout>
  );
}
