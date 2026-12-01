import Link from "next/link";

import { MoveStudentDialog } from "@/components/admin/move-student-dialog";
import { EditStudentDialog } from "@/components/students/edit-student-dialog";
import { InviteDialog } from "@/components/invite-dialog";
import type { Dictionary } from "@/lib/dictionary";
import type { getStudentDetail } from "@/lib/lessons";
import type { getOrganizationOptions } from "@/lib/organizations";

interface StudentHeaderProps {
  student: NonNullable<Awaited<ReturnType<typeof getStudentDetail>>>["student"];
  /** The org the student is in. */
  organizationGuid: string;
  /** Offers moving the student between these (Admin only). */
  organizations: Awaited<ReturnType<typeof getOrganizationOptions>> | null;
  t: Dictionary["students"];
}

export function StudentHeader({
  student,
  organizationGuid,
  organizations,
  t,
}: StudentHeaderProps) {
  return (
    <div>
      <Link
        href="/students"
        className="text-xs text-muted-foreground hover:text-foreground"
      >
        {t.allStudents}
      </Link>
      <div className="mt-2 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">
            {student.firstName} {student.lastName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {student.email} · {t.statuses[student.status]}
            {!student.hasPassword && ` · ${t.noPassword}`}
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {!student.hasPassword && (
            <InviteDialog
              invitee={{
                guid: student.guid,
                name: `${student.firstName} ${student.lastName}`,
                email: student.email,
              }}
            />
          )}
          {organizations && (
            <MoveStudentDialog
              studentGuid={student.guid}
              studentName={`${student.firstName} ${student.lastName}`}
              currentOrganizationGuid={organizationGuid}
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
  );
}
