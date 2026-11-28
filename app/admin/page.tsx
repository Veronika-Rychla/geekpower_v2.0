import { notFound } from "next/navigation";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OrganizationDialog } from "@/components/admin/organization-dialog";
import { TeacherDialog } from "@/components/admin/teacher-dialog";
import { getCurrentUser } from "@/lib/guards";
import { getOrganizations, getTeachers } from "@/lib/organizations";
import { getDictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import { hasAdminAccess } from "@/lib/utils";

export async function generateMetadata() {
  return { title: (await getDictionary()).admin.title };
}

/** Admin only: organizations and their teachers. */
export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || !hasAdminAccess(user.role)) {
    notFound();
  }

  const [organizations, teachers, dictionary] = await Promise.all([
    getOrganizations(),
    getTeachers(),
    getDictionary(),
  ]);
  const t = dictionary.admin;
  const options = organizations.map(({ guid, name }) => ({ guid, name }));

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-16">
      <h1 className="text-2xl font-semibold">{t.title}</h1>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">{t.organizations}</h2>
          <OrganizationDialog />
        </div>
        {organizations.map((org) => (
          <Card key={org.guid}>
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
                  </CardDescription>
                </div>
                <OrganizationDialog
                  organization={{ guid: org.guid, name: org.name }}
                />
              </div>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">{t.teachers}</h2>
          <TeacherDialog organizations={options} />
        </div>
        {teachers.map((teacher) => (
          <Card key={teacher.guid}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <CardTitle>
                    {teacher.firstName} {teacher.lastName}
                  </CardTitle>
                  <CardDescription>
                    {teacher.email} ·{" "}
                    {dictionary.students.statuses[teacher.status]}
                  </CardDescription>
                  <CardDescription>{teacher.organizationName}</CardDescription>
                </div>
                <TeacherDialog teacher={teacher} organizations={options} />
              </div>
            </CardHeader>
          </Card>
        ))}
        {teachers.length === 0 && (
          <p className="text-sm text-muted-foreground">{t.noTeachers}</p>
        )}
      </section>
    </div>
  );
}
