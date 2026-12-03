import { useDictionary } from "@/components/i18n-provider";
import type { BugReportStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { STATUS_STYLES } from "./constants";

export function StatusBadge({ status }: { status: BugReportStatus }) {
  const t = useDictionary().bugReports;
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
        STATUS_STYLES[status],
      )}
    >
      {t.statuses[status]}
    </span>
  );
}
