import { notFound } from "next/navigation";

import { SectionLayout } from "@/components/sections/section-layout";
import { getDictionary } from "@/lib/dictionary";
import { getExtra } from "@/lib/extras";
import { getCurrentUser } from "@/lib/guards";

export default async function ExtraLayout({
  children,
  params,
}: LayoutProps<"/extra/[extraSlug]">) {
  const { extraSlug } = await params;

  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const extra = await getExtra(user, extraSlug);
  if (!extra) {
    notFound();
  }
  const t = (await getDictionary()).extras;

  return (
    <SectionLayout
      back={{ href: "/extra", label: t.back }}
      basePath={`/extra/${extra.slug}`}
      title={extra.title}
      sections={extra.sections}
      showProgress={false}
    >
      {children}
    </SectionLayout>
  );
}
