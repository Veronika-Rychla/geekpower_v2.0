import { notFound } from "next/navigation";

import { OrganizationCard } from "@/components/admin/organization-card";
import { OrganizationDialog } from "@/components/admin/organization-dialog";
import { TeacherCard } from "@/components/admin/teacher-card";
import { CreateTeacherDialog } from "@/components/admin/teacher-dialog";
import { getCurrentUser } from "@/lib/guards";
import { getOrganizations, getTeachers } from "@/lib/organizations";
import { getDictionary } from "@/lib/dictionary";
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
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-8">
      <h1 className="text-2xl font-semibold">{t.title}</h1>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">{t.organizations}</h2>
          <OrganizationDialog />
        </div>
        {organizations.map((org) => (
          <OrganizationCard key={org.guid} org={org} t={t} />
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">{t.teachers}</h2>
          <CreateTeacherDialog organizations={options} />
        </div>
        {teachers.map((teacher) => (
          <TeacherCard
            key={teacher.guid}
            teacher={teacher}
            organizations={organizations}
            t={dictionary.students}
            admin={t}
          />
        ))}
        {teachers.length === 0 && (
          <p className="text-sm text-muted-foreground">{t.noTeachers}</p>
        )}
      </section>
    </div>
  );
}
