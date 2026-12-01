import Link from "next/link";
import { TriangleAlert } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { DashboardSection } from "@/components/dashboard/dashboard-section";
import { getDictionary } from "@/lib/dictionary";
import type { OrganizationOption } from "@/lib/organizations";

/** Admin only, and only while some org has no teacher: names them and links to /admin. */
export async function NoTeacherSection({
  organizations,
}: {
  organizations: OrganizationOption[];
}) {
  const t = (await getDictionary()).dashboard;

  return (
    <DashboardSection
      className="w-full ring-2 ring-admin md:w-full"
      title={
        <span className="flex items-center gap-2 text-admin">
          <TriangleAlert className="size-4" />
          {t.noTeacherTitle}
        </span>
      }
      actions={
        <Link
          href="/admin"
          className={buttonVariants({ variant: "admin", size: "sm" })}
        >
          {t.openAdmin}
        </Link>
      }
    >
      <p className="text-muted-foreground">{t.noTeacherHint}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {organizations.map((org) => (
          <li
            key={org.guid}
            className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-sm font-medium text-destructive"
          >
            {org.name}
          </li>
        ))}
      </ul>
    </DashboardSection>
  );
}
