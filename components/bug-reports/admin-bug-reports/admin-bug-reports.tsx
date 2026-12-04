import { BugReportList } from "@/components/bug-reports/bug-report-list";
import {
  countBugReportsIn,
  getBugReportsIn,
  type BugReportsPage,
} from "@/lib/bug-reports";
import type { Dictionary } from "@/lib/dictionary";
import {
  OPEN_BUG_REPORT_STATUSES,
  RESOLVED_BUG_REPORT_STATUSES,
} from "@/lib/types";
import { ResolvedSection } from "./resolved-section";

/** Null when loading failed: only that part of the page says so. */
function orNull<T>(promise: Promise<T>): Promise<T | null> {
  return promise.catch((error: unknown) => {
    console.error(error);
    return null;
  });
}

/**
 * The Admin's /bug-reports: every open report (Reported, Acknowledged), then the
 * resolved ones (Rejected, Fixed) only when asked for (`showResolved`).
 */
export async function AdminBugReports({
  showResolved,
  t,
}: {
  showResolved: boolean;
  t: Dictionary["bugReports"];
}) {
  const [open, resolved] = await Promise.all([
    orNull(getBugReportsIn(OPEN_BUG_REPORT_STATUSES)),
    orNull<BugReportsPage>(
      showResolved
        ? getBugReportsIn(RESOLVED_BUG_REPORT_STATUSES)
        : countBugReportsIn(RESOLVED_BUG_REPORT_STATUSES).then((count) => ({
            reports: [],
            count,
          })),
    ),
  ]);

  return (
    <>
      {open ? (
        <BugReportList
          reports={open.reports}
          emptyText={t.emptyOpen}
          canManage
        />
      ) : (
        <p className="text-sm text-muted-foreground">{t.loadFailed}</p>
      )}
      <ResolvedSection shown={showResolved} resolved={resolved} t={t} />
    </>
  );
}
