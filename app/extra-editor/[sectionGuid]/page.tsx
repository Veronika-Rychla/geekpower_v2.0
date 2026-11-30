import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getExtraSectionVersion, updateExtraSection } from "@/lib/actions";
import { getCurrentUser } from "@/lib/guards";
import { getEditableExtraSection, getExtraSectionVersions } from "@/lib/extras";
import { hasTeacherAccess, isGuid } from "@/lib/utils";
import { SublessonEditor } from "@/components/lessons/editor/sublesson-editor";
import { getDictionary } from "@/lib/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).editor.editSection };
}

export default async function EditExtraSectionPage({
  params,
}: PageProps<"/extra-editor/[sectionGuid]">) {
  const user = await getCurrentUser();
  if (!user || !hasTeacherAccess(user.role)) {
    notFound();
  }

  const { sectionGuid } = await params;
  // A malformed guid would make Postgres throw instead of finding nothing
  if (!isGuid(sectionGuid)) {
    notFound();
  }
  const [section, versions] = await Promise.all([
    getEditableExtraSection(user.organizationGuid, sectionGuid),
    getExtraSectionVersions(user.organizationGuid, sectionGuid),
  ]);
  if (!section) {
    notFound();
  }

  return (
    <SublessonEditor
      parentTitle={section.extra.title}
      titleHint={(await getDictionary()).extras.titleHint}
      cancelHref={`/extra/${section.extra.slug}/${section.slug}`}
      save={updateExtraSection.bind(null, section.guid)}
      sublesson={{
        guid: section.guid,
        title: section.title,
        slug: section.slug,
        body: section.body,
        isDraft: section.isDraft,
      }}
      history={{
        current: section.saved,
        versions,
        load: getExtraSectionVersion,
      }}
    />
  );
}
