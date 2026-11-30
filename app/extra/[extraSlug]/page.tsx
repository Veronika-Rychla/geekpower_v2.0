import { notFound, redirect } from "next/navigation";

import { getDictionary } from "@/lib/dictionary";
import { getExtra } from "@/lib/extras";
import { getCurrentUser } from "@/lib/guards";

export default async function ExtraIndexPage({
  params,
}: PageProps<"/extra/[extraSlug]">) {
  const { extraSlug } = await params;

  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const extra = await getExtra(user, extraSlug);
  if (!extra) {
    notFound();
  }
  const [first] = extra.sections;
  if (first) {
    redirect(`/extra/${extra.slug}/${first.slug}`);
  }

  // Only teachers get here: students don't see an Extra without sections.
  return (
    <p className="px-4 py-8 text-sm text-muted-foreground sm:px-8">
      {(await getDictionary()).lessons.noSections}
    </p>
  );
}
