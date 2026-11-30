import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TeacherDialog } from "@/components/admin/teacher-dialog";
import { InviteDialog } from "@/components/invite-dialog";
import type { Dictionary } from "@/lib/dictionary";
import type { OrganizationOption, TeacherSummary } from "@/lib/organizations";

interface TeacherCardProps {
  teacher: TeacherSummary;
  organizations: OrganizationOption[];
  /** Account wording, shared with students. */
  t: Dictionary["students"];
}

export function TeacherCard({ teacher, organizations, t }: TeacherCardProps) {
  const name = `${teacher.firstName} ${teacher.lastName}`;
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle>{name}</CardTitle>
            <CardDescription>
              {teacher.email} · {t.statuses[teacher.status]}
              {!teacher.hasPassword && ` · ${t.noPassword}`}
            </CardDescription>
            <CardDescription>{teacher.organizationName}</CardDescription>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {!teacher.hasPassword && (
              <InviteDialog
                invitee={{ guid: teacher.guid, name, email: teacher.email }}
              />
            )}
            <TeacherDialog teacher={teacher} organizations={organizations} />
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
