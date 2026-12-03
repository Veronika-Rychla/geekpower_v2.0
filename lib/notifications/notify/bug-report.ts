// What students and teachers report, for the Admins.
import "server-only";

import { fill } from "@/lib/i18n";
import { deliver } from "../deliver";

export function notifyBugReported({
  title,
  reporterName,
}: {
  title: string;
  reporterName: string;
}) {
  return deliver("bug_reported", null, (t) => ({
    title: t.bug_reported.title,
    body: fill(t.bug_reported.body, { name: reporterName, title }),
    url: "/bug-reports",
  }));
}
