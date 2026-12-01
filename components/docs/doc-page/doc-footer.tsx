import Link from "next/link";

import type { Dictionary } from "@/lib/dictionary";
import { docHref, type Doc } from "@/lib/docs";

interface DocFooterProps {
  doc: Doc;
  docs: Doc[];
  t: Dictionary["docs"];
}

/** The doc's frontmatter: related docs and the code it describes. */
export function DocFooter({ doc, docs, t }: DocFooterProps) {
  const related = doc.related
    .map((slug) => docs.find((d) => d.slug === slug))
    .filter((d) => d !== undefined);

  if (related.length === 0 && doc.code.length === 0) {
    return null;
  }

  return (
    <footer className="grid gap-6 border-t pt-6 text-sm sm:grid-cols-2">
      {related.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">{t.related}</h2>
          <ul className="flex flex-col gap-1">
            {related.map((d) => (
              <li key={d.slug}>
                <Link href={docHref(d.slug)} className="text-primary">
                  {d.title}
                </Link>
                <p className="text-muted-foreground">{d.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {doc.code.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">{t.code}</h2>
          <ul className="flex flex-col gap-1 font-mono text-xs">
            {doc.code.map((codePath) => (
              <li key={codePath} className="break-all text-muted-foreground">
                {codePath}
              </li>
            ))}
          </ul>
        </section>
      )}
    </footer>
  );
}
