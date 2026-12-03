import type { BugReport } from "@/lib/types";
import { formatDateTime } from "@/lib/dates";
import { fill } from "@/lib/i18n";
import { useDictionary, useLocale } from "@/components/i18n-provider";
import { BugStatusDialog } from "@/components/bug-reports/bug-status-dialog";
import { BugReportDetails } from "./bug-report-details";
import { StatusBadge } from "./status-badge";

interface BugReportRowProps {
  report: BugReport;
  canManage: boolean;
  detailed: boolean;
}

export function BugReportRow({
  report,
  canManage,
  detailed,
}: BugReportRowProps) {
  const t = useDictionary().bugReports;
  const locale = useLocale();

  return (
    <li className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="font-medium break-words">{report.title}</h3>
          <p className="text-xs text-muted-foreground">
            {formatDateTime(report.createdAt, locale)}
            {canManage &&
              ` · ${fill(t.reportedBy, {
                name: report.reporterName ?? t.deletedUser,
                organization: report.organizationName,
              })}`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <StatusBadge status={report.status} />
          {canManage && <BugStatusDialog report={report} />}
        </div>
      </div>
      {detailed && <BugReportDetails report={report} canManage={canManage} />}
    </li>
  );
}
