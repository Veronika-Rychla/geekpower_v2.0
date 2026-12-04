import { notFound } from "next/navigation";

import { AdminBugReports } from "@/components/bug-reports/admin-bug-reports";
import { MyBugReports } from "@/components/bug-reports/my-bug-reports";
import { getDictionary } from "@/lib/dictionary";
import { getCurrentUser } from "@/lib/guards";
import { hasAdminAccess } from "@/lib/utils";

export async function generateMetadata() {
  const user = await getCurrentUser();
  const t = (await getDictionary()).bugReports;
  return { title: user && hasAdminAccess(user.role) ? t.title : t.myTitle };
}

/**
 * The Admin: every open bug, and the resolved ones with `?resolved=1`.
 * Everyone else: the bugs they reported.
 */
export default async function BugReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ resolved?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    notFound();
  }
  const isAdmin = hasAdminAccess(user.role);
  const t = (await getDictionary()).bugReports;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      <h1 className="text-2xl font-semibold">
        {isAdmin ? t.title : t.myTitle}
      </h1>
      {isAdmin ? (
        <AdminBugReports
          showResolved={(await searchParams).resolved === "1"}
          t={t}
        />
      ) : (
        <MyBugReports userGuid={user.guid} t={t} />
      )}
    </div>
  );
}
