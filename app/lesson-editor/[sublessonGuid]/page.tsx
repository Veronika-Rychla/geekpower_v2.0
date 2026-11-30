import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getSublessonVersion, updateSublesson } from "@/lib/actions";
import { getCurrentUser } from "@/lib/guards";
import { getEditableSublesson, getSublessonVersions } from "@/lib/lessons";
import { hasTeacherAccess, isGuid } from "@/lib/utils";
import { SublessonEditor } from "@/components/lessons/editor/sublesson-editor";
import { getDictionary } from "@/lib/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).editor.editSection };
}

export default async function EditSublessonPage({
  params,
}: PageProps<"/lesson-editor/[sublessonGuid]">) {
  const user = await getCurrentUser();
  if (!user || !hasTeacherAccess(user.role)) {
    notFound();
  }

  const { sublessonGuid } = await params;
  // A malformed guid would make Postgres throw instead of finding nothing
  if (!isGuid(sublessonGuid)) {
    notFound();
  }
  const [sublesson, versions] = await Promise.all([
    getEditableSublesson(user.organizationGuid, sublessonGuid),
    getSublessonVersions(user.organizationGuid, sublessonGuid),
  ]);
  if (!sublesson) {
    notFound();
  }

  return (
    <SublessonEditor
      parentTitle={sublesson.lesson.title}
      cancelHref={`/lessons/${sublesson.lesson.slug}/${sublesson.slug}`}
      save={updateSublesson.bind(null, sublesson.guid)}
      sublesson={{
        guid: sublesson.guid,
        title: sublesson.title,
        slug: sublesson.slug,
        body: sublesson.body,
        isDraft: sublesson.isDraft,
      }}
      history={{
        current: sublesson.saved,
        versions,
        load: getSublessonVersion,
      }}
    />
  );
}
