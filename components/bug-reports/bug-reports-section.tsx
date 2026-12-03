import Link from "next/link";

import { DashboardSection } from "@/components/dashboard/dashboard-section";
import { BugReportList } from "@/components/bug-reports/bug-report-list";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import type { BugReport } from "@/lib/types";

interface BugReportsSectionProps {
  /** The newest open reports and the open count; null when loading them failed. */
  openBugs: { reports: BugReport[]; count: number } | null;
}

/** The Admin's dashboard card: open bug reports, linking to all of them. */
export async function BugReportsSection({ openBugs }: BugReportsSectionProps) {
  const dictionary = await getDictionary();
  const t = dictionary.bugReports;

  return (
    <DashboardSection
      title={
        <span className="flex items-center gap-2 text-admin">
          {t.title}
          {openBugs && (
            <span className="rounded-full bg-admin/10 px-2 py-0.5 text-xs font-medium tabular-nums">
              {fill(t.open, { count: openBugs.count })}
            </span>
          )}
        </span>
      }
      actions={
        <Link
          href="/bug-reports"
          className={buttonVariants({ variant: "admin", size: "sm" })}
        >
          {t.showAll}
        </Link>
      }
    >
      {openBugs ? (
        <BugReportList
          reports={openBugs.reports}
          emptyText={t.emptyOpen}
          detailed={false}
          canManage
        />
      ) : (
        <p className="text-sm text-muted-foreground">{t.loadFailed}</p>
      )}
    </DashboardSection>
  );
}
