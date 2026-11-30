import { notFound } from "next/navigation";

import { compileSection } from "@/components/lessons/compile-section";
import { SectionArticle } from "@/components/sections/section-article";
import { checkExtraQuiz } from "@/lib/actions";
import { getDictionary } from "@/lib/dictionary";
import { getExtra, getExtraSectionBody } from "@/lib/extras";
import { getCurrentUser } from "@/lib/guards";
import { hasTeacherAccess } from "@/lib/utils";

export default async function ExtraSectionPage({
  params,
}: PageProps<"/extra/[extraSlug]/[sectionSlug]">) {
  const { extraSlug, sectionSlug } = await params;

  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const extra = await getExtra(user, extraSlug);
  const section = extra?.sections.find((s) => s.slug === sectionSlug);
  if (!section) {
    notFound();
  }

  const [source, dictionary] = await Promise.all([
    getExtraSectionBody(user, section.guid),
    getDictionary(),
  ]);
  if (source === null) {
    notFound();
  }

  // No saved answers to pass: nothing about an Extra is stored per user.
  const { content } = await compileSection(
    source,
    checkExtraQuiz.bind(null, section.guid),
  );

  return (
    <SectionArticle
      isTeacher={hasTeacherAccess(user.role)}
      isDraft={section.isDraft}
      editHref={`/extra-editor/${section.guid}`}
      t={dictionary.lessons}
    >
      {content}
    </SectionArticle>
  );
}
