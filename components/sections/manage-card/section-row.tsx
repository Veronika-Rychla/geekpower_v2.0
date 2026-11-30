import Link from "next/link";
import { Pencil } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { CardLink } from "@/components/card-link";
import { DeleteDialog } from "@/components/delete-dialog";
import { DraftBadge } from "@/components/draft-badge";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import type { SectionMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Where a row's links go and what deleting does: lessons and Extras differ. */
export interface SectionRowActions {
  /** The lesson's or Extra's own path; each section is under it. */
  basePath: string;
  /** The section editor's path, without the section's guid. */
  editorPath: string;
  /** Server action deleting a section. */
  remove: (guid: string) => Promise<unknown>;
  /** Extra consequences of deleting, for the confirmation. */
  removeDescription?: string;
}

export function SectionRow({
  section,
  editing,
  basePath,
  editorPath,
  remove,
  removeDescription,
}: SectionRowActions & { section: SectionMeta; editing: boolean }) {
  const dictionary = useDictionary();
  const t = dictionary.lessons;

  return (
    <div className="relative flex items-center justify-between gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted/50">
      <div className="flex min-w-0 items-center gap-2">
        <CardLink
          href={`${basePath}/${section.slug}`}
          className={cn(
            "truncate hover:underline",
            section.isDraft && "text-muted-foreground italic",
          )}
        >
          {section.displayTitle}
        </CardLink>
        {section.isDraft && <DraftBadge />}
      </div>
      {editing && (
        <div className="relative z-10 flex shrink-0 items-center">
          <Link
            href={`${editorPath}/${section.guid}`}
            aria-label={t.editSection}
            title={t.editSection}
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <Pencil className="size-3.5" />
          </Link>
          <DeleteDialog
            item="section"
            title={section.title}
            description={removeDescription}
            confirmText={fill(dictionary.deleteDialog.confirmPhrase, {
              title: section.title,
            })}
            onDelete={remove.bind(null, section.guid)}
          />
        </div>
      )}
    </div>
  );
}
