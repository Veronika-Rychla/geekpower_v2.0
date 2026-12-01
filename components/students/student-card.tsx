import Link from "next/link";
import { KeyRound } from "lucide-react";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InviteDialog } from "@/components/invite-dialog";
import type { Dictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import type { StudentSummary } from "@/lib/lessons";

/**
 * A student on /students. The whole card opens the student's page (the name
 * link is stretched over it); one without a password also gets an Invite button.
 */
export function StudentCard({
  student,
  t,
}: {
  student: StudentSummary;
  t: Dictionary["students"];
}) {
  const name = `${student.firstName} ${student.lastName}`;

  return (
    <Card className="relative transition-colors hover:bg-muted">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <CardTitle>
              <Link
                href={`/students/${student.guid}`}
                className="after:absolute after:inset-0"
              >
                {name}
              </Link>
            </CardTitle>
            <CardDescription>{student.email}</CardDescription>
            {!student.hasPassword && (
              <span className="flex w-fit items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                <KeyRound className="size-3" />
                {t.noPassword}
              </span>
            )}
            <CardDescription>
              {fill(t.progress, {
                unlocked: student.unlockedLessonCount,
                lessons: student.totalLessonCount,
                completed: student.completedSublessonCount,
                sections: student.totalSublessonCount,
              })}
            </CardDescription>
          </div>
          {!student.hasPassword && (
            // Above the stretched link, so clicking it opens the dialog instead.
            <div className="relative z-10 shrink-0">
              <InviteDialog
                invitee={{ guid: student.guid, name, email: student.email }}
              />
            </div>
          )}
        </div>
      </CardHeader>
    </Card>
  );
}
