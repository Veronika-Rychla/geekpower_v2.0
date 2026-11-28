import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SublessonMeta } from "@/lib/lessons";
import { useDictionary } from "@/components/i18n-provider";

interface SublessonLinksProps {
  lessonSlug: string;
  sublessons: SublessonMeta[];
  showProgress: boolean;
  onNavigate: () => void;
}

export function SublessonLinks({
  lessonSlug,
  sublessons,
  showProgress,
  onNavigate,
}: SublessonLinksProps) {
  const pathname = usePathname();
  const dictionary = useDictionary();

  return (
    <>
      {sublessons.map((sublesson) => {
        const href = `/lessons/${lessonSlug}/${sublesson.slug}`;
        const isActive = pathname === href;

        return (
          <Link
            key={sublesson.slug}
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
              (sublesson.completedAt ? (
                <CheckCircle2 className="size-3.5 shrink-0 text-green-500" />
              ) : (
                <Circle className="size-3.5 shrink-0" />
              ))}
            <span className={cn("truncate", sublesson.isDraft && "italic")}>
              {sublesson.displayTitle}
            </span>
            {sublesson.isDraft && (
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
