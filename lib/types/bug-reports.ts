// public.bug_reports (db/2026-12-bug-reports.sql)

/** Stored in English, translated only for display. */
export const BUG_REPORT_STATUSES = [
  "Reported",
  "Acknowledged",
  "Rejected",
  "Fixed",
] as const;
export type BugReportStatus = (typeof BUG_REPORT_STATUSES)[number];

/** Still waiting for the Admin to fix or reject them. */
export const OPEN_BUG_REPORT_STATUSES = [
  "Reported",
  "Acknowledged",
] as const satisfies readonly BugReportStatus[];

/** The Admin has decided: hidden on /bug-reports until asked for. */
export const RESOLVED_BUG_REPORT_STATUSES = [
  "Rejected",
  "Fixed",
] as const satisfies readonly BugReportStatus[];

export const BUG_TITLE_MAX_LENGTH = 150;
export const BUG_DESCRIPTION_MAX_LENGTH = 5000;
export const BUG_SCREENSHOTS_MAX_COUNT = 5;
export const BUG_NOTE_MAX_LENGTH = 2000;

export interface BugReport {
  guid: string;
  title: string;
  description: string;
  /** Cloudinary URLs. */
  screenshots: string[];
  pageUrl: string | null;
  userAgent: string | null;
  status: BugReportStatus;
  adminNote: string | null;
  createdAt: string; // timestamptz
  updatedAt: string; // timestamptz
  /** Null once the reporter's account is deleted. */
  reporterName: string | null;
  organizationName: string;
}
