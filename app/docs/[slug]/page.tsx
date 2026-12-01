import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DocPage } from "@/components/docs/doc-page";
import { loadDocPage } from "@/lib/docs";

export async function generateMetadata({
  params,
}: PageProps<"/docs/[slug]">): Promise<Metadata> {
  const { doc } = await loadDocPage((await params).slug);
  return { title: doc.title, description: doc.summary };
}

/** Admin only: one doc from docs/. */
export default async function DocSlugPage({
  params,
}: PageProps<"/docs/[slug]">) {
  const { slug } = await params;
  // The overview lives at /docs
  if (slug === "index") {
    notFound();
  }
  return <DocPage {...await loadDocPage(slug)} />;
}
