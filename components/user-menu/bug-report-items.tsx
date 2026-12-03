import Link from "next/link";
import { Bug, ListChecks } from "lucide-react";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/components/i18n-provider";
import { adminMenuItemClassName } from "@/components/admin/constants";

/** Everyone but the Admin: report a bug, and see the ones they reported. */
export function ReportBugItems({ onReportBug }: { onReportBug: () => void }) {
  const t = useDictionary().userMenu;
  return (
    <>
      <DropdownMenuItem onClick={onReportBug}>
        <Bug />
        {t.reportBug}
      </DropdownMenuItem>
      <DropdownMenuItem render={<Link href="/bug-reports" />}>
        <ListChecks />
        {t.myBugReports}
      </DropdownMenuItem>
    </>
  );
}

/** The Admin: every reported bug. */
export function ReportedBugsItem() {
  const t = useDictionary().userMenu;
  return (
    <DropdownMenuItem
      className={adminMenuItemClassName}
      render={<Link href="/bug-reports" />}
    >
      <Bug />
      {t.bugReports}
    </DropdownMenuItem>
  );
}
