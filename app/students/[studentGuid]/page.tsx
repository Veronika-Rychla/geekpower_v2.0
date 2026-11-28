import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Circle, Lock } from "lucide-react";

import { getCurrentUser } from "@/lib/guards";
import { formatDateTime } from "@/lib/dates";
import { hasAdminAccess, hasTeacherAccess, isGuid } from "@/lib/utils";
import { getOrganizationOptions } from "@/lib/organizations";
import { MoveStudentDialog } from "@/components/admin/move-student-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EditStudentDialog } from "@/components/students/edit-student-dialog";
import { unlockLesson } from "@/lib/actions";
import { getStudentDetail } from "@/lib/lessons";
import { getDictionary, getLocale } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";

export default async function StudentDetailPage({
  params,
}: PageProps<"/students/[studentGuid]">) {
  const { studentGuid } = await params;

  const user = await getCurrentUser();
  if (!user || !hasTeacherAccess(user.role) || !isGuid(studentGuid)) {
    notFound();
  }

  const detail = await getStudentDetail(user.organizationGuid, studentGuid);
  if (!detail) {
    notFound();
  }

  const { student, lessons } = detail;
  const [dictionary, locale, organizations] = await Promise.all([
    getDictionary(),
    getLocale(),
    // Only the Admin moves students between orgs
    hasAdminAccess(user.role) ? getOrganizationOptions() : null,
  ]);
  const t = dictionary.students;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      <div>
        <Link
          href="/students"
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          {t.allStudents}
        </Link>
        <div className="mt-2 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{student.firstName} {student.lastName}</h1>
            <p className="text-sm text-muted-foreground">
              {student.email} · {t.statuses[student.status]}
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {organizations && (
              <MoveStudentDialog
                studentGuid={student.guid}
                currentOrganizationGuid={user.organizationGuid}
                organizations={organizations}
              />
            )}
            <EditStudentDialog
              guid={student.guid}
              firstName={student.firstName}
              lastName={student.lastName}
              email={student.email}
              status={student.status}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {lessons.map((lesson) => {
          const completedCount = lesson.sublessons.filter(
            (s) => s.completedAt,
          ).length;

          return (
            <Card key={lesson.guid}>
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <CardTitle>{lesson.displayTitle}</CardTitle>
                  {!lesson.unlocked && (
                    <form
                      action={unlockLesson.bind(
                        null,
                        student.guid,
                        lesson.guid,
                      )}
                    >
                      <Button type="submit" size="sm" variant="outline">
                        {t.unlock}
                      </Button>
                    </form>
                  )}
                </div>
                <CardDescription>
                  {lesson.unlocked ? (
                    <>
                      {fill(t.sectionsCompleted, {
                        done: completedCount,
                        total: lesson.sublessons.length,
                      })}
                      {lesson.unlockedAt && (
                        <span className="text-xs text-muted-foreground">
                          {fill(t.unlockedAt, {
                            date: formatDateTime(lesson.unlockedAt, locale),
                          })}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Lock className="size-3.5" /> {t.locked}
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              {lesson.unlocked && (
                <div className="flex flex-col gap-1.5 px-6 pb-6">
                  {lesson.sublessons.map((sublesson) => (
                    <div
                      key={sublesson.guid}
                      className="flex items-center gap-2 text-sm"
                    >
                      {sublesson.completedAt ? (
                        <CheckCircle2 className="size-3.5 shrink-0 text-green-500" />
                      ) : (
                        <Circle className="size-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <span
                        className={
                          sublesson.completedAt ? "" : "text-muted-foreground"
                        }
                      >
                        {sublesson.displayTitle}
                      </span>
                      {sublesson.completedAt && (
                        <span className="text-xs text-muted-foreground">
                          · {formatDateTime(sublesson.completedAt, locale)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
