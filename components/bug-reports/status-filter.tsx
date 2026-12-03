import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { BUG_REPORT_STATUSES, type BugReportStatus } from "@/lib/types";
import type { Dictionary } from "@/lib/dictionary";

/** The Admin's tabs on /bug-reports: one status, or all of them (null). */
export function StatusFilter({
  current,
  t,
}: {
  current: BugReportStatus | null;
  t: Dictionary["bugReports"];
}) {
  const options = [
    ...BUG_REPORT_STATUSES.map((status) => ({
      value: status as BugReportStatus | null,
      label: t.statuses[status],
      href: `/bug-reports?status=${status}`,
    })),
    { value: null, label: t.all, href: "/bug-reports?status=all" },
  ];

  return (
    <nav className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Link
          key={option.href}
          href={option.href}
          aria-current={option.value === current ? "page" : undefined}
          className={buttonVariants({
            variant: option.value === current ? "admin" : "outline",
            size: "sm",
          })}
        >
          {option.label}
        </Link>
      ))}
    </nav>
  );
}
