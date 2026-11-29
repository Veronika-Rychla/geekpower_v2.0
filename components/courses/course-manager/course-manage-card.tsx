import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CardLink, clickableCardClassName } from "@/components/card-link";
import { CourseDialog } from "@/components/courses/course-dialog";
import { DeleteDialog } from "@/components/delete-dialog";
import { DraftBadge } from "@/components/draft-badge";
import { useDictionary } from "@/components/i18n-provider";
import { deleteCourse } from "@/lib/actions";
import { fill } from "@/lib/i18n";
import type { CourseMeta } from "@/lib/lessons";
import { cn } from "@/lib/utils";

export function CourseManageCard({
  course,
  editing,
}: {
  course: CourseMeta;
  editing: boolean;
}) {
  const t = useDictionary().courses;
  const isEmpty = course.lessons.length === 0;

  return (
    <Card
      className={cn(clickableCardClassName, course.isDraft && "border-dashed")}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <CardTitle>
              <CardLink
                href={`/courses/${course.slug}`}
                className="hover:underline"
              >
                {course.title}
              </CardLink>
            </CardTitle>
            {course.isDraft && <DraftBadge />}
          </div>
          {editing && (
            <div className="relative z-10 flex shrink-0 items-center">
              <CourseDialog
                course={{
                  guid: course.guid,
                  title: course.title,
                  slug: course.slug,
                  description: course.description,
                  isDraft: course.isDraft,
                }}
              />
              {/* Only an empty course can be deleted */}
              {isEmpty && (
                <DeleteDialog
                  item="course"
                  title={course.title}
                  onDelete={deleteCourse.bind(null, course.guid)}
                />
              )}
            </div>
          )}
        </div>
        {course.description && (
          <CardDescription className="whitespace-pre-line">
            {course.description}
          </CardDescription>
        )}
        <CardDescription>
          {fill(t.lessonCount, { count: course.lessons.length })}
        </CardDescription>
        {editing && !isEmpty && (
          <CardDescription className="text-xs">
            {t.deleteBlocked}
          </CardDescription>
        )}
      </CardHeader>
    </Card>
  );
}
