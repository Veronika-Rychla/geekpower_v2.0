import Link from "next/link";
import { Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { CardLink, clickableCardClassName } from "@/components/card-link";
import { DeleteDialog } from "@/components/delete-dialog";
import { DraftBadge } from "@/components/draft-badge";
import { useDictionary } from "@/components/i18n-provider";
import { LessonDialog } from "@/components/lessons/manage/lesson-dialog";
import { deleteLesson } from "@/lib/actions";
import { fill } from "@/lib/i18n";
import type { CourseRef, LessonMeta } from "@/lib/lessons";
import { cn } from "@/lib/utils";
import { SectionList } from "./section-list";

export function LessonCard({
  lesson,
  courses,
  editing,
}: {
  lesson: LessonMeta;
  courses: CourseRef[];
  editing: boolean;
}) {
  const dictionary = useDictionary();
  const t = dictionary.lessons;

  return (
    <Card
      className={cn(clickableCardClassName, lesson.isDraft && "border-dashed")}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <CardTitle>
              <CardLink
                href={`/lessons/${lesson.slug}`}
                className="hover:underline"
              >
                {lesson.displayTitle}
              </CardLink>
            </CardTitle>
            {lesson.isDraft && <DraftBadge />}
          </div>
          {editing && (
            <div className="relative z-10 flex shrink-0 items-center">
              <LessonDialog
                lesson={{
                  guid: lesson.guid,
                  title: lesson.title,
                  slug: lesson.slug,
                  isDraft: lesson.isDraft,
                }}
                courseGuid={lesson.course.guid}
                courses={courses}
              />
              <DeleteDialog
                item="lesson"
                title={lesson.title}
                description={t.deleteLessonDescription}
                confirmText={fill(dictionary.deleteDialog.confirmPhrase, {
                  title: lesson.title,
                })}
                onDelete={deleteLesson.bind(null, lesson.guid)}
              />
            </div>
          )}
        </div>
      </CardHeader>

      <SectionList lesson={lesson} editing={editing} />

      {editing && (
        <div className="px-6 pb-4">
          <Link
            href={`/lesson-editor/new?lesson=${lesson.guid}`}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "relative z-10 gap-1.5",
            })}
          >
            <Plus className="size-3.5" />
            {t.addSection}
          </Link>
        </div>
      )}
    </Card>
  );
}
