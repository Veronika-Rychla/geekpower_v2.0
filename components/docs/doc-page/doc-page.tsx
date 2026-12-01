import { DocMarkdown } from "@/components/docs/doc-markdown";
import type { Dictionary } from "@/lib/dictionary";
import type { Doc } from "@/lib/docs";
import { DocFooter } from "./doc-footer";
import { DocSidebar } from "./doc-sidebar";

interface DocPageProps {
  doc: Doc;
  /** Every doc, for the sidebar and the related links. */
  docs: Doc[];
  t: Dictionary["docs"];
}

/** One doc from docs/, with the list of all docs beside it. */
export function DocPage({ doc, docs, t }: DocPageProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-8 md:flex-row">
      <DocSidebar docs={docs} current={doc.slug} title={t.title} />
      <article className="flex min-w-0 flex-1 flex-col gap-8">
        <div className="prose max-w-none prose-invert prose-code:before:content-none prose-code:after:content-none">
          <DocMarkdown content={doc.content} zoomLabel={t.zoom} />
        </div>
        <DocFooter doc={doc} docs={docs} t={t} />
      </article>
    </div>
  );
}
