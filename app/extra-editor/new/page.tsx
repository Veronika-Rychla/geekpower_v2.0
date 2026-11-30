import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { createExtraSection } from "@/lib/actions";
import { getCurrentUser } from "@/lib/guards";
import { getExtraSummary } from "@/lib/extras";
import { hasTeacherAccess, isGuid } from "@/lib/utils";
import { SublessonEditor } from "@/components/lessons/editor/sublesson-editor";
import { getDictionary } from "@/lib/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).editor.newSection };
}

/** `/extra-editor/new?extra=<extra guid>` */
export default async function NewExtraSectionPage({
  searchParams,
}: PageProps<"/extra-editor/new">) {
  const user = await getCurrentUser();
  if (!user || !hasTeacherAccess(user.role)) {
    notFound();
  }

  const { extra: extraGuid } = await searchParams;
  const extra = isGuid(extraGuid)
    ? await getExtraSummary(user.organizationGuid, extraGuid)
    : null;
  if (!extra) {
    notFound();
  }

  return (
    <SublessonEditor
      parentTitle={extra.title}
      titleHint={(await getDictionary()).extras.titleHint}
      cancelHref="/extra"
      save={createExtraSection.bind(null, extra.guid)}
    />
  );
}
