import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SublessonMeta } from "@/lib/lessons";
import { useDictionary } from "@/components/i18n-provider";

interface MobileSectionsProps {
  /** The link back to the course. */
  back: { href: string; label: string };
  lessonSlug: string;
  lessonTitle: string;
  sublessons: SublessonMeta[];
  open: boolean;
  onToggle: () => void;
  /** The section links, shown when open. */
  children: ReactNode;
}

/** The phone version of the sidebar: the current section, opening the list. */
export function MobileSections(props: MobileSectionsProps) {
  const { lessonSlug, lessonTitle, sublessons, open } = props;
  const pathname = usePathname();
  const t = useDictionary().lessons;

  const activeSublesson = sublessons.find(
    (sublesson) => pathname === `/lessons/${lessonSlug}/${sublesson.slug}`,
  );

  return (
    <div className="bg-popover shadow-sm md:hidden">
      <div className="flex items-center justify-between gap-2 border-b border-border p-4">
        <h2 className="truncate text-sm font-semibold">{lessonTitle}</h2>
        <Link
          href={props.back.href}
          className="max-w-1/2 shrink-0 truncate text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {props.back.label}
        </Link>
      </div>

      <button
        type="button"
        onClick={props.onToggle}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-sm font-medium"
        aria-expanded={open}
      >
        <span className="truncate">
          {activeSublesson?.displayTitle ?? t.sections}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-border px-4 pb-4 pt-2">
          {props.children}
        </nav>
      )}
    </div>
  );
}
