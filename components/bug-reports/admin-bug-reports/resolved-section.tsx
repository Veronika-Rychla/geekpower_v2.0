import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { BugReportList } from "@/components/bug-reports/bug-report-list";
import type { BugReportsPage } from "@/lib/bug-reports";
import type { Dictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";

/**
 * Rejected and Fixed reports under the open ones: a link showing how many there are,
 * or, once opened, the list. `resolved` is null when loading failed.
 */
export function ResolvedSection({
  shown,
  resolved,
  t,
}: {
  shown: boolean;
  resolved: BugReportsPage | null;
  t: Dictionary["bugReports"];
}) {
  const toggle = (href: string, label: string) => (
    <Link
      href={href}
      scroll={false}
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      {label}
    </Link>
  );

  if (!shown) {
    // Nothing resolved yet, or the count failed: no link
    if (!resolved?.count) return null;
    return (
      <div>
        {toggle(
          "/bug-reports?resolved=1",
          fill(t.showResolved, { count: resolved.count }),
        )}
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-4 border-t border-border pt-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">{t.resolvedTitle}</h2>
        {toggle("/bug-reports", t.hideResolved)}
      </div>
      {resolved ? (
        <BugReportList
          reports={resolved.reports}
          emptyText={t.emptyResolved}
          canManage
        />
      ) : (
        <p className="text-sm text-muted-foreground">{t.loadFailed}</p>
      )}
    </section>
  );
}
