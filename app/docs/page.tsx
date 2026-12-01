import type { Metadata } from "next";

import { DocPage } from "@/components/docs/doc-page";
import { loadDocPage } from "@/lib/docs";
import { getDictionary } from "@/lib/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionary()).docs.title };
}

/** Admin only: the overview doc (docs/index.md). */
export default async function DocsPage() {
  return <DocPage {...await loadDocPage("index")} />;
}
