---
title: Bug reports
summary: Students and teachers report bugs from the user menu; the Admin is notified and sets each one Acknowledged, Rejected or Fixed with a note.
related: [notifications, dashboard, blog, organizations, image-cleanup]
code:
  [
    app/bug-reports/page.tsx,
    components/bug-reports/,
    components/user-menu/bug-report-items.tsx,
    lib/bug-reports.ts,
    lib/actions/bug-reports/,
    lib/cloudinary/,
    lib/notifications/notify/bug-report.ts,
    lib/types/bug-reports.ts,
    db/2026-12-bug-reports.sql,
    db/2026-12-bug-reports-acknowledged.sql,
  ]
---

# Bug reports

Everyone except the Admin can report a bug. The Admin reads every report, from every org, and decides what happens to it. Schema in `db/2026-12-bug-reports.sql` (`public.bug_reports`), with the Acknowledged status added by `db/2026-12-bug-reports-acknowledged.sql`.

## Reporting a bug

The user menu has **Report a bug** and **My bug reports** for students and teachers (`components/user-menu/bug-report-items.tsx`). The Admin's menu has **Reported bugs** instead, in the admin color.

**Report a bug** opens `ReportBugDialog` (`components/bug-reports/report-bug-dialog/`) with:

- a title (up to 150 characters) and a description (up to 5,000)
- up to 5 screenshots (JPEG, PNG, WebP or GIF, 10 MB each)
- the page the form was opened on and the browser's user agent, added without asking. A page URL that isn't http(s) is dropped, because the Admin sees it as a link.

Screenshots upload as soon as they're picked, straight from the browser to Cloudinary's `bug-reports` folder (`useScreenshots`, which reuses the Markdown editor's `uploadImage`). Students may sign uploads only to that folder (`createImageUpload` in `lib/actions/images.ts`), and `createBugReport` accepts only URLs on our Cloudinary account in that folder (`isUploadedImageUrl`). The form can't be sent while an upload is still running.

A screenshot that doesn't end up in a report is deleted from Cloudinary again (`useUnsentUploads`, `discardBugScreenshots` in `lib/actions/bug-reports/discard-screenshots.ts`, `destroyImage` in `lib/cloudinary/`): when the user removes it with its X, and when the form closes unsent, including uploads that finish after it closed. The action takes only URLs in our `bug-reports` folder and skips any URL already in a report, so a sent screenshot is never deleted. It's best effort: a screenshot is left behind if the tab is closed with the form open, or if Cloudinary refuses the delete (logged); the daily [image-cleanup](image-cleanup.md) deletes those a day later.

`createBugReport` (`lib/actions/bug-reports/create.ts`) refuses Admins. It stores the report with status **Reported** and the reporter's org (their own: Admins are refused, so `getCurrentUser`'s org is theirs), reading the reporter's name in the same `db.batch`, then notifies the Admins from `after()`. The dialog then thanks the user and links to **My bug reports**.

## Statuses

```mermaid
stateDiagram-v2
  [*] --> Reported: createBugReport
  Reported --> Acknowledged: Admin
  Reported --> Rejected: Admin
  Reported --> Fixed: Admin
  Acknowledged --> Rejected: Admin
  Acknowledged --> Fixed: Admin
  Rejected --> Reported: Admin
  Fixed --> Reported: Admin
  Rejected --> Fixed: Admin
  Fixed --> Rejected: Admin
```

**Acknowledged** tells the reporter the Admin has seen the report and is working on it. Reported and Acknowledged are **open** (`OPEN_BUG_REPORT_STATUSES`); Rejected and Fixed are **resolved** (`RESOLVED_BUG_REPORT_STATUSES`).

The Admin can set any status at any time, with an optional note (up to 2,000 characters) that the reporter sees (`BugStatusDialog`, `updateBugReport`). Statuses are stored in English (`BUG_REPORT_STATUSES`) and translated only for display. Nobody deletes a report. When the reporter's account is deleted, the report stays and shows "Deleted user".

## Who sees what

`/bug-reports` (`app/bug-reports/page.tsx`) is one page for everyone signed in:

- **The Admin** sees every open report (Reported, Acknowledged) from every org, newest first (`AdminBugReports`, `getBugReportsIn`). Under them, **Show resolved (N)** (`?resolved=1`, `ResolvedSection`) lists the Rejected and Fixed ones; they're loaded only then, and only counted (`countBugReportsIn`) before. Each report shows who sent it and from which org, the page and browser, and the screenshots.
- **Everyone else** sees only the reports they sent (`MyBugReports`, `getMyBugReports`, by `reporter_guid`): status, description, screenshots and the Admin's note.

This is the one read that isn't scoped by `user.organizationGuid` (see [organizations](organizations.md)). A reporter's read is narrower than the org (only their own rows), and the Admin's is Admin only.

The Admin's dashboard has a **Reported bugs** card with the open count and the five newest open (Reported or Acknowledged) reports (`getOpenBugReports`, `BugReportsSection`; see [dashboard](dashboard.md)). If loading them fails, the page and the card still render, and the card says so.

## Flow: reporting a bug

```mermaid
sequenceDiagram
  actor U as Student or teacher
  participant D as ReportBugDialog
  participant C as Cloudinary
  participant S as createBugReport
  participant DB as Neon
  participant P as Push (Admins)
  U->>D: pick screenshots
  D->>C: signed upload (folder bug-reports)
  C-->>D: image URL
  U->>D: Send report
  D->>S: title, description, URLs, page, browser
  S->>S: not Admin, validate, URLs on our Cloudinary
  S->>DB: INSERT bug_reports (status Reported)
  S-->>D: { success }
  S-)P: after(): notifyBugReported
```

## Flow: discarding an unsent screenshot

```mermaid
sequenceDiagram
  actor U as Student or teacher
  participant D as ReportBugDialog
  participant A as discardBugScreenshots
  participant DB as Neon
  participant C as Cloudinary
  U->>D: X on a screenshot, or close the form unsent
  D->>A: the screenshots' URLs
  A->>A: not Admin, URLs in our bug-reports folder
  A->>DB: SELECT reports with any of these screenshots
  A->>C: destroy (invalidate) each URL not in a report
```

## Notification

`bug_reported` goes to every Admin (audience `"admins"` in `lib/notifications/events.ts`), whichever org they're showing. Its text names the reporter and the title, and it links to `/bug-reports`. Admins can switch it off in `/settings` (see [notifications](notifications.md)).
