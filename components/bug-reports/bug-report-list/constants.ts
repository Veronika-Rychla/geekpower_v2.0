import type { BugReportStatus } from "@/lib/types";

export const STATUS_STYLES: Record<BugReportStatus, string> = {
  Reported: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Acknowledged: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  Rejected: "bg-foreground/5 text-muted-foreground",
  Fixed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
};
