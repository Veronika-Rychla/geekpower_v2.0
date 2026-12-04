import { notFound } from "next/navigation";

import { BugReportList } from "@/components/bug-reports/bug-report-list";
import { StatusFilter } from "@/components/bug-reports/status-filter";
import { getBugReports, getMyBugReports } from "@/lib/bug-reports";
import { getDictionary } from "@/lib/dictionary";
import { getCurrentUser } from "@/lib/guards";
import { BUG_REPORT_STATUSES, type BugReportStatus } from "@/lib/types";
import { hasAdminAccess } from "@/lib/utils";

export async function generateMetadata() {
  const user = await getCurrentUser();
  const t = (await getDictionary()).bugReports;
  return { title: user && hasAdminAccess(user.role) ? t.title : t.myTitle };
}

/** ?status=Reported|Acknowledged|Rejected|Fixed|all for the Admin; Reported by default. */
function parseStatus(param: string | undefined): BugReportStatus | null {
  if (param === "all") return null;
  return BUG_REPORT_STATUSES.find((status) => status === param) ?? "Reported";
}

/** The Admin: every reported bug. Everyone else: the bugs they reported. */
export default async function BugReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    notFound();
  }
  const isAdmin = hasAdminAccess(user.role);
  const status = parseStatus((await searchParams).status);

  const [reports, dictionary] = await Promise.all([
    (isAdmin ? getBugReports(status) : getMyBugReports(user.guid)).catch(
      (error: unknown) => {
        console.error(error);
        return null;
      },
    ),
    getDictionary(),
  ]);
  const t = dictionary.bugReports;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      <h1 className="text-2xl font-semibold">
        {isAdmin ? t.title : t.myTitle}
      </h1>
      {isAdmin && <StatusFilter current={status} t={t} />}
      {reports ? (
        <BugReportList
          reports={reports}
          emptyText={isAdmin ? t.empty : t.emptyMine}
          canManage={isAdmin}
        />
      ) : (
        <p className="text-sm text-muted-foreground">{t.loadFailed}</p>
      )}
    </div>
  );
}
