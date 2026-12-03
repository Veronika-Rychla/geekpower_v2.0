import type { BugReport } from "@/lib/types";
import { fill } from "@/lib/i18n";
import { useDictionary } from "@/components/i18n-provider";

/** The description, screenshots, the Admin's note, and (for the Admin) page and browser. */
export function BugReportDetails({
  report,
  canManage,
}: {
  report: BugReport;
  canManage: boolean;
}) {
  const t = useDictionary().bugReports;

  return (
    <>
      <p className="text-sm break-words whitespace-pre-wrap">
        {report.description}
      </p>
      {report.screenshots.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {report.screenshots.map((url, index) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary */}
                <img
                  src={url}
                  alt={fill(t.screenshotAlt, { number: index + 1 })}
                  className="size-20 rounded-md border object-cover"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
      {canManage && (report.pageUrl || report.userAgent) && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-2 text-xs text-muted-foreground">
          {report.pageUrl && (
            <>
              <dt>{t.page}</dt>
              <dd className="break-all">
                <a
                  href={report.pageUrl}
                  className="underline-offset-4 hover:underline"
                >
                  {report.pageUrl}
                </a>
              </dd>
            </>
          )}
          {report.userAgent && (
            <>
              <dt>{t.browser}</dt>
              <dd className="break-all">{report.userAgent}</dd>
            </>
          )}
        </dl>
      )}
      {report.adminNote && (
        <div className="rounded-md border-l-2 border-admin bg-admin/5 px-3 py-2 text-sm">
          <p className="text-xs font-medium text-admin">{t.note}</p>
          <p className="break-words whitespace-pre-wrap">{report.adminNote}</p>
        </div>
      )}
    </>
  );
}
