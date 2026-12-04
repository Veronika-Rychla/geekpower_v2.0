import { BugReportList } from "@/components/bug-reports/bug-report-list";
import { getMyBugReports } from "@/lib/bug-reports";
import type { Dictionary } from "@/lib/dictionary";

/** A student's or teacher's /bug-reports: the bugs they reported. */
export async function MyBugReports({
  userGuid,
  t,
}: {
  userGuid: string;
  t: Dictionary["bugReports"];
}) {
  const reports = await getMyBugReports(userGuid).catch((error: unknown) => {
    console.error(error);
    return null;
  });
  return reports ? (
    <BugReportList reports={reports} emptyText={t.emptyMine} />
  ) : (
    <p className="text-sm text-muted-foreground">{t.loadFailed}</p>
  );
}
