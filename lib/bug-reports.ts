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

/** The reports this user sent, newest first. */
export async function getMyBugReports(userGuid: string): Promise<BugReport[]> {
  return selectBugReports(eq(bugReports.reporterGuid, userGuid), {
    withReporter: false,
  });
}

/** Some of the reports in a group, and how many the group has in all. */
export interface BugReportsPage {
  reports: BugReport[];
  count: number;
}

/**
 * The newest reports with one of `statuses` (up to `limit`), and how many there are in all.
 * Across every org: Admin only.
 */
export async function getBugReportsIn(
  statuses: readonly BugReportStatus[],
  limit = 500,
): Promise<BugReportsPage> {
  const [reports, count] = await Promise.all([
    selectBugReports(inArray(bugReports.status, [...statuses]), {
      withReporter: true,
      limit,
    }),
    countBugReportsIn(statuses),
  ]);
  return { reports, count };
}

/** How many reports have one of `statuses`. Across every org: Admin only. */
export async function countBugReportsIn(
  statuses: readonly BugReportStatus[],
): Promise<number> {
  const [row] = await db
    .select({ count: count() })
    .from(bugReports)
    .where(inArray(bugReports.status, [...statuses]));
  return row.count;
}

/** The newest open (Reported or Acknowledged) reports and how many are open. Admin only. */
export function getOpenBugReports(limit: number) {
  return getBugReportsIn(OPEN_BUG_REPORT_STATUSES, limit);
}
