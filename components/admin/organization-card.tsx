import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OrganizationDialog } from "@/components/admin/organization-dialog";
import type { Dictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import type { OrganizationSummary } from "@/lib/organizations";
import { cn } from "@/lib/utils";

/** One org with its counts; red when it has no teacher. */
export function OrganizationCard({
  org,
  t,
}: {
  org: OrganizationSummary;
  t: Dictionary["admin"];
}) {
  const noTeacher = org.teacherCount === 0;
  return (
    <Card className={cn(noTeacher && "ring-2 ring-destructive")}>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle>
              {org.name}
              {org.isMain && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {t.mainOrganization}
                </span>
              )}
            </CardTitle>
            <CardDescription>
              {fill(t.organizationCounts, {
                teachers: org.teacherCount,
                students: org.studentCount,
              })}
              {noTeacher && (
                <span className="font-medium text-destructive">
                  {" · "}
                  {t.noTeacher}
                </span>
              )}
            </CardDescription>
          </div>
          <OrganizationDialog
            organization={{ guid: org.guid, name: org.name }}
          />
        </div>
      </CardHeader>
    </Card>
  );
}
