---
title: Roles and organizations
summary: The three roles, how every record belongs to one org, and how queries are scoped to it.
related: [auth, data-layer, bookings, blog]
code:
  [
    lib/guards.ts,
    lib/utils.ts,
    lib/organizations.ts,
    app/admin/,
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

- moves teachers between orgs (their content stays) and students (their old org's progress is deleted) with `moveUserToOrganization`
- switches the org every page shows with the user menu's Organization submenu (`active-org` cookie, `setActiveOrganization`)
