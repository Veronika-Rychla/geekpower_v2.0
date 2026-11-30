import Link from "next/link";
import { Pencil } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import type { Dictionary } from "@/lib/dictionary";

/** Above a section, for teachers: whether it's a draft, and the editor link. */
export function TeacherBar({
  isDraft,
  editHref,
  t,
}: {
  isDraft: boolean;
  editHref: string;
  t: Dictionary["lessons"];
}) {
  return (
    <div className="not-prose mb-6 flex items-center justify-end gap-3">
      {isDraft && (
        <span className="text-xs text-muted-foreground">{t.draftHidden}</span>
      )}
      <Link
        href={editHref}
        className={buttonVariants({
          variant: "outline",
          size: "sm",
          className: "gap-1.5",
        })}
      >
        <Pencil className="size-3.5" />
        {t.editSection}
      </Link>
    </div>
  );
}
