"use client";

import type { BugReport } from "@/lib/types";
import { cn } from "@/lib/utils";
import { BugReportRow } from "./bug-report-row";

interface BugReportListProps {
  reports: BugReport[];
  emptyText: string;
  /** The Admin's view: who reported it, from where, and the status button. */
  canManage?: boolean;
  /** Shows the description and screenshots, not just the title. */
  detailed?: boolean;
  className?: string;
}

export function BugReportList({
  reports,
  emptyText,
  canManage = false,
  detailed = true,
  className,
}: BugReportListProps) {
  if (reports.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <ul
      className={cn("flex flex-col divide-y divide-foreground/10", className)}
    >
      {reports.map((report) => (
        <BugReportRow
          key={report.guid}
          report={report}
          canManage={canManage}
          detailed={detailed}
        />
      ))}
    </ul>
  );
}
