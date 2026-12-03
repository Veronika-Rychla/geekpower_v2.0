---
title: Dashboard, announcements and contact messages
summary: The home page after sign-in, which sections each role sees, org announcements, and the website's contact messages.
related: [organizations, blog, bookings, public-api, bug-reports]
code:
  [
    app/dashboard/page.tsx,
    components/dashboard/,
    lib/announcements.ts,
    lib/actions/announcements.ts,
    components/announcements/,
    lib/contact.ts,
    lib/actions/contact.ts,
    components/contact/,
  ]
---

# Dashboard, announcements and contact messages

## The dashboard

`/dashboard` (`app/dashboard/page.tsx`) is the home page after sign-in. It loads everything for the user's org in parallel and renders one of three layouts from `components/dashboard/`:

| Section                | Student (`UserDashboard`) | Teacher (`TeacherDashboard`)  | Admin (`AdminDashboard`) |
| ---------------------- | ------------------------- | ----------------------------- | ------------------------ |
| Announcements          | read                      | read, create, edit, delete    | same as teacher          |
| Blog posts             | published only            | incl. drafts, "new post" link | same as teacher          |
| Pending bookings       | –                         | main org only                 | main org only            |
| Contact messages       | –                         | read, mark resolved           | also delete              |
| Orgs without a teacher | –                         | –                             | only while there are any |
| Reported bugs          | –                         | –                             | open ones, newest five   |

- Students never load contact messages, because they hold visitors' personal data.
- The bookings section is `null`, so hidden, unless `canManageBookings(user)` (see [bookings](bookings.md)).
- The admin layout differs from the teacher's in the title, the delete button on contact messages, the "Organizations without a teacher" section (`NoTeacherSection`, see [organizations](organizations.md)) and the "Reported bugs" card (`BugReportsSection`, see [bug-reports](bug-reports.md)). Those are drawn in the admin color. If the bug reports fail to load, only their card says so.

## Announcements

Short org-wide notes from teachers to everyone in the org (`public.announcements`).

- Read with `getAnnouncements(org)` in `lib/announcements.ts`: newest first, at most 100, with the author's current name joined from `users`.
- A `type` is `"Announcement"` or `"Update"` (`ANNOUNCEMENT_TYPES` in `lib/types/`). It's stored in English and translated only for display.
- `createAnnouncement` / `updateAnnouncement` / `deleteAnnouncement` (`lib/actions/announcements.ts`) need a teacher, and only touch rows in the teacher's org. A title has a max length (`ANNOUNCEMENT_TITLE_MAX_LENGTH`), a body up to 10,000 characters. Editing sets `updated_at`.
- UI: `components/announcements/` (list, create/edit dialog, form).

Announcements send no email and no push notification.

## Contact messages

The public website's contact form posts to `POST /api/contact_form` (see [public-api](public-api.md)).

- `createContactMessage` (`lib/contact.ts`) always stores the message in the **main org** (`contact_messages`, `resolved = false`). The visitor's `locale` is used for the "thanks" email and not stored.
- After the response, from `after()`: a push notification to the main org's teachers (`notifyContactMessage`) and two emails, `contactToInbox` and `contactReceived` (see [emails](emails.md)).
- Teachers see them on the dashboard (`components/contact/`), newest first, and mark them resolved or unresolved with `setContactMessageResolved`. Only the Admin deletes one (`deleteContactMessage`).
