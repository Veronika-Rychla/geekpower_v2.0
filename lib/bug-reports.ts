import "server-only";

import { sql } from "@/app/database";
import { toIso } from "@/lib/dates";
import type { BugReport, BugReportStatus } from "@/lib/types";

type Row = Record<string, unknown>;

function toBugReport(row: Row): BugReport {
  return {
    guid: row.guid as string,
    title: row.title as string,
    description: row.description as string,
    screenshots: (row.screenshots as string[] | null) ?? [],
    pageUrl: row.page_url as string | null,
    userAgent: row.user_agent as string | null,
    status: row.status as BugReportStatus,
    adminNote: row.admin_note as string | null,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
    reporterName: row.reporter_name as string | null,
    organizationName: row.organization_name as string,
  };
}

/**
 * All reports, newest first, or only those with `status`. Across every org: callers must
 * restrict this to the Admin.
 */
export async function getBugReports(
  status: BugReportStatus | null,
  limit = 500,
): Promise<BugReport[]> {
  const rows = await sql`
    SELECT b.*, o.name AS organization_name,
      NULLIF(trim(concat_ws(' ', u.first_name, u.last_name)), '') AS reporter_name
    FROM bug_reports b
    JOIN organizations o ON o.guid = b.organization_guid
    LEFT JOIN users u ON u.guid = b.reporter_guid
    WHERE ${status}::text IS NULL OR b.status = ${status}
    ORDER BY b.created_at DESC
    LIMIT ${limit}
  `;
  return rows.map(toBugReport);
}

/** The reports this user sent, newest first. */
export async function getMyBugReports(userGuid: string): Promise<BugReport[]> {
  const rows = await sql`
    SELECT b.*, o.name AS organization_name, NULL AS reporter_name
    FROM bug_reports b
    JOIN organizations o ON o.guid = b.organization_guid
    WHERE b.reporter_guid = ${userGuid}
    ORDER BY b.created_at DESC
  `;
  return rows.map(toBugReport);
}

/** The newest open reports and how many are open in all. Admin only. */
export async function getOpenBugReports(
  limit: number,
): Promise<{ reports: BugReport[]; count: number }> {
  const [reports, [row]] = await Promise.all([
    getBugReports("Reported", limit),
    sql`SELECT count(*)::int AS count FROM bug_reports WHERE status = 'Reported'`,
  ]);
  return { reports, count: row.count as number };
}
