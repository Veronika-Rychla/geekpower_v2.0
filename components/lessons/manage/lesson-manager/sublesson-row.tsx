import Link from "next/link";
import { Pencil } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { CardLink } from "@/components/card-link";
import { DeleteDialog } from "@/components/delete-dialog";
import { DraftBadge } from "@/components/draft-badge";
import { useDictionary } from "@/components/i18n-provider";
import { deleteSublesson } from "@/lib/actions";
import { fill } from "@/lib/i18n";
import type { LessonMeta, SublessonMeta } from "@/lib/lessons";
import { cn } from "@/lib/utils";

export function SublessonRow({
  lesson,
  sublesson,
  editing,
}: {
  lesson: LessonMeta;
  sublesson: SublessonMeta;
  editing: boolean;
}) {
  const dictionary = useDictionary();
  const t = dictionary.lessons;

  return (
    <div className="relative flex items-center justify-between gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted/50">
      <div className="flex min-w-0 items-center gap-2">
        <CardLink
          href={`/lessons/${lesson.slug}/${sublesson.slug}`}
          className={cn(
            "truncate hover:underline",
            sublesson.isDraft && "text-muted-foreground italic",
          )}
        >
          {sublesson.displayTitle}
        </CardLink>
        {sublesson.isDraft && <DraftBadge />}
      </div>
      {editing && (
        <div className="relative z-10 flex shrink-0 items-center">
          <Link
            href={`/lesson-editor/${sublesson.guid}`}
            aria-label={t.editSection}
            title={t.editSection}
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          >
            <Pencil className="size-3.5" />
          </Link>
          <DeleteDialog
            item="section"
            title={sublesson.title}
            description={t.deleteSectionDescription}
            confirmText={fill(dictionary.deleteDialog.confirmPhrase, {
              title: sublesson.title,
            })}
            onDelete={deleteSublesson.bind(null, sublesson.guid)}
          />
        </div>
      )}
    </div>
  );
}
