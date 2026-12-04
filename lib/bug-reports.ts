import "server-only";

import { count, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { db } from "@/app/database";
import { bugReports, organizations, users } from "@/lib/db/schema";
import { toIso } from "@/lib/dates";
import {
  OPEN_BUG_REPORT_STATUSES,
  type BugReport,
  type BugReportStatus,
} from "@/lib/types";

/** Reports matching `where`, newest first, with their org's name and (if `withReporter`) the reporter's. */
async function selectBugReports(
  where: SQL | undefined,
  { withReporter, limit }: { withReporter: boolean; limit?: number },
): Promise<BugReport[]> {
  const reporterName = withReporter
    ? sql<
        string | null
      >`NULLIF(trim(concat_ws(' ', ${users.firstName}, ${users.lastName})), '')`
    : sql<null>`NULL`;
  const query = db
    .select({
      report: bugReports,
      organizationName: organizations.name,
      reporterName,
    })
    .from(bugReports)
    .innerJoin(
      organizations,
      eq(organizations.guid, bugReports.organizationGuid),
    )
    .leftJoin(users, eq(users.guid, bugReports.reporterGuid))
    .where(where)
    .orderBy(desc(bugReports.createdAt));
  const rows = await (limit === undefined ? query : query.limit(limit));
  return rows.map(({ report, organizationName, reporterName }) => ({
    guid: report.guid,
    title: report.title,
    description: report.description,
    screenshots: report.screenshots ?? [],
    pageUrl: report.pageUrl,
    userAgent: report.userAgent,
    status: report.status,
    adminNote: report.adminNote,
    createdAt: toIso(report.createdAt),
    updatedAt: toIso(report.updatedAt),
    reporterName,
    organizationName,
  }));
}

/**
 * All reports, newest first, or only those with `status`. Across every org: callers must
 * restrict this to the Admin.
 */
export async function getBugReports(
  status: BugReportStatus | null,
  limit = 500,
): Promise<BugReport[]> {
  return selectBugReports(
    status === null ? undefined : eq(bugReports.status, status),
    { withReporter: true, limit },
  );
}

/** The reports this user sent, newest first. */
export async function getMyBugReports(userGuid: string): Promise<BugReport[]> {
  return selectBugReports(eq(bugReports.reporterGuid, userGuid), {
    withReporter: false,
  });
}

/** The newest open (Reported or Acknowledged) reports and how many are open in all. Admin only. */
export async function getOpenBugReports(
  limit: number,
): Promise<{ reports: BugReport[]; count: number }> {
  const isOpen = inArray(bugReports.status, [...OPEN_BUG_REPORT_STATUSES]);
  const [reports, [row]] = await Promise.all([
    selectBugReports(isOpen, { withReporter: true, limit }),
    db.select({ count: count() }).from(bugReports).where(isOpen),
  ]);
  return { reports, count: row.count };
}
