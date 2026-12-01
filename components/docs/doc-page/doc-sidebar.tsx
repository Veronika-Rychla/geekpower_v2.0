import Link from "next/link";

import { docHref, type Doc } from "@/lib/docs";
import { cn } from "@/lib/utils";

interface DocSidebarProps {
  docs: Doc[];
  current: string;
  title: string;
}

/** The list of docs: a column beside the doc, wrapped links above it on phones. */
export function DocSidebar({ docs, current, title }: DocSidebarProps) {
  return (
    <nav className="flex shrink-0 flex-col gap-3 md:sticky md:top-8 md:w-56 md:self-start">
      <h2 className="text-sm font-semibold text-muted-foreground">{title}</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm md:flex-col">
        {docs.map((doc) => (
          <li key={doc.slug}>
            <Link
              href={docHref(doc.slug)}
              aria-current={doc.slug === current ? "page" : undefined}
              className={cn(
                "text-muted-foreground transition-colors hover:text-foreground",
                doc.slug === current && "font-medium text-primary",
              )}
            >
              {doc.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
