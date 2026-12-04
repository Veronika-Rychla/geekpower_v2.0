---
title: Roles and organizations
summary: The three roles, how every record belongs to one org, and how queries are scoped to it.
related: [auth, data-layer, bookings, blog]
code:
  [
    lib/guards.ts,
    lib/utils.ts,
    lib/organizations.ts,
    lib/protected-teachers.ts,
    lib/actions/admin/,
    app/admin/,
    components/admin/,
    db/2026-11-organizations.sql,
  ]
---

# Roles and organizations

## Roles

`Admin` | `Teacher` | `User` (student). Gate with `hasAdminAccess` / `hasTeacherAccess` from `lib/utils.ts` instead of comparing role strings.

Teachers and admins see all of their org's courses and lessons; students see only lessons unlocked for them, in courses unlocked for them (see [courses-and-lessons](courses-and-lessons.md)).

## Organizations

Every user and every course, lesson, Extra, dictionary word, blog post, announcement and contact message belongs to exactly one org (`organization_guid`, schema in `db/2026-11-organizations.sql`). Teachers in the same org share everything; a solo teacher is an org of one.

Sections, versions and progress are scoped through their lesson (an Extra's sections through their Extra).

## Org scoping of queries

**Every query a teacher or student triggers filters by `user.organizationGuid`** from `getCurrentUser()`/`require*()` in `lib/guards.ts`. It's read from the DB per request, not from the JWT, so a move takes effect immediately. A row outside the user's org is "Not found".

## The main org

The main org (`organizations.is_main`, GeekPower) owns:

- the public website's blog (`/api/blog`, and `/blog` when signed out)
- all contact-form messages
- all lesson bookings (see [bookings](bookings.md))

## What only the Admin does

Only the Admin manages orgs and teachers (`/admin`, `lib/organizations.ts`):

- creates orgs and teachers, and edits teachers (`OrganizationCard`, `components/admin/teacher-dialog/`)
- moves teachers and students between orgs (see below)
- switches the org every page shows with the user menu's Organization submenu (`active-org` cookie, `setActiveOrganization`)

Everything only the Admin sees or can do is drawn in the admin color, orange (see [design system](design-system.md)).

## Moving someone to another org

Every move asks to confirm first (`ConfirmMoveDialog` in `components/admin/confirm-move-dialog.tsx`), naming who moves, from where and to where, and what it does to them:

- **A teacher** is moved by picking another org in their Edit dialog (`EditTeacherDialog`). `updateTeacher` saves the edits and the new org in one `UPDATE`, so either both are saved or neither. Their content (lessons, Extras, words, blog posts, announcements) stays with the old org, still showing them as author. The dialog warns when they leave the main org (they lose the website's bookings, contact messages, blog and the notifications about them) and when the old org is left without a teacher.
- **A student** is moved with **Move to organization** on their page (`MoveStudentDialog`). `moveUserToOrganization` deletes their progress in the old org (course and lesson unlocks, finished sections, quiz answers, the practice of its words) and moves them, in one transaction.

Both actions return `{ error }` for what the Admin can fix (a protected teacher, a taken email), which the dialog shows. Anything else that throws shows "Something went wrong" instead of breaking the page.

```mermaid
sequenceDiagram
  actor A as Admin
  participant D as Edit / Move dialog
  participant C as ConfirmMoveDialog
  participant S as updateTeacher / moveUserToOrganization
  participant DB as Neon
  A->>D: pick another org
  D->>C: open, with the consequences
  A->>C: Yes, move
  C->>S: server action
  S->>S: protected teacher? → { error }
  S->>DB: one UPDATE (teacher) or one transaction (student)
  S-->>C: { success } or { error } shown in the dialog
```

### Protected teachers

`lib/protected-teachers.ts` lists teachers (by guid, so a rename keeps it) who always stay active in the main org: Veronika Rychlá, who runs GeekPower. Nobody, the Admin included, can move or deactivate them. Their Edit dialog disables Status and Organization, with the reason in a tooltip, and the teacher card shows "Protected". The server checks it too (`protectedTeacherError` in `lib/actions/admin/protection.ts`, used by `updateTeacher` and `moveUserToOrganization`).

### Orgs without a teacher

An org with no teacher has nobody to unlock lessons for its students. On `/admin` its card gets a red border and "No teacher", and the Admin's dashboard shows an "Organizations without a teacher" section naming them (`getOrganizationsWithoutTeacher`), which disappears once each has one.
