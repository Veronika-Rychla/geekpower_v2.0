import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SectionMeta } from "@/lib/types";
import { useDictionary } from "@/components/i18n-provider";

interface SectionLinksProps {
  basePath: string;
  sections: SectionMeta[];
  showProgress: boolean;
  onNavigate: () => void;
}

export function SectionLinks({
  basePath,
  sections,
  showProgress,
  onNavigate,
}: SectionLinksProps) {
  const pathname = usePathname();
  const dictionary = useDictionary();

  return (
    <>
      {sections.map((section) => {
        const href = `${basePath}/${section.slug}`;
        const isActive = pathname === href;

        return (
          <Link
            key={section.slug}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
              isActive
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {showProgress &&
              (section.completedAt ? (
                <CheckCircle2 className="size-3.5 shrink-0 text-green-500" />
              ) : (
                <Circle className="size-3.5 shrink-0" />
              ))}
            <span className={cn("truncate", section.isDraft && "italic")}>
              {section.displayTitle}
            </span>
            {section.isDraft && (
              <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                {dictionary.common.draft}
              </span>
            )}
          </Link>
        );
      })}
    </>
  );
}
