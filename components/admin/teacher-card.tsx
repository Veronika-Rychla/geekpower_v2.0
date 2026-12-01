import { Lock } from "lucide-react";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EditTeacherDialog } from "@/components/admin/teacher-dialog";
import { InviteDialog } from "@/components/invite-dialog";
import type { Dictionary } from "@/lib/dictionary";
import type { OrganizationSummary, TeacherSummary } from "@/lib/organizations";

interface TeacherCardProps {
  teacher: TeacherSummary;
  organizations: OrganizationSummary[];
  /** Account wording, shared with students. */
  t: Dictionary["students"];
  admin: Dictionary["admin"];
}

export function TeacherCard({
  teacher,
  organizations,
  t,
  admin,
}: TeacherCardProps) {
  const name = `${teacher.firstName} ${teacher.lastName}`;
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle className="flex items-center gap-2">
              {name}
              {teacher.isProtected && (
                <span
                  className="inline-flex items-center gap-1 text-xs font-normal text-muted-foreground"
                  title={admin.protectedTeacherHint}
                >
                  <Lock className="size-3" />
                  {admin.protected}
                </span>
              )}
            </CardTitle>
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
                triggerVariant="admin"
              />
            )}
            <EditTeacherDialog
              teacher={teacher}
              organizations={organizations}
            />
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
