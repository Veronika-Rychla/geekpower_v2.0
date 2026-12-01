---
title: Data layer
summary: Neon Postgres with raw SQL, the list of tables, where reads and server actions live, and how dates travel.
related: [organizations, courses-and-lessons, extras]
code:
  [
    app/database/index.ts,
    lib/types/,
    db/,
    lib/data.ts,
    lib/lessons/,
    lib/extras/,
    lib/announcements.ts,
    lib/actions/,
    lib/dates/,
  ]
---

# Data layer

## Database access

`app/database/index.ts` exports the Neon `sql` tagged template. It's raw SQL with no ORM.

There are no migrations in the repo: the schema exists only in Neon. `db/*.sql` holds the scripts that were run for each feature, and `lib/types/` documents the tables. [database](database.md) has diagrams of every table, generated with `npm run docs:db`; run it again after changing the schema.

## Tables

- `public`: `organizations`, `users` (incl. `locale`), `announcements`, `password_reset_tokens`, `blog_posts`, `contact_messages`, `booking_availability`, `bookings`, `push_subscriptions`, `notification_preferences`
- `content`: `courses`, `lessons`, `sublessons`, `sublesson_versions`, `extras`, `extra_sections`, `extra_section_versions`, `words`
- `progress`: `courses`, `lessons`, `sublessons`, `interactions`

## Reads

Reads live in `lib/data.ts`, `lib/lessons/`, `lib/extras/`, `lib/words.ts` and `lib/announcements.ts`. Every read a teacher or student triggers filters by their org (see [organizations](organizations.md)).

## Mutations

All mutations are server actions in `lib/actions/`, grouped by feature and imported from `@/lib/actions`. Each one checks the session/role itself and calls `revalidatePath`.

Each action file starts with `"use server"` and `index.ts` has no directive. Every export of a `"use server"` file is callable from the browser, so helpers shared between action files go in a file without the directive.

## Dates

Dates travel through the app as ISO 8601 strings, because they must be serializable to cross from server to client components.

- Convert DB `Date`s at the data layer with `toIso` / `toIsoOrNull`.
- Format or compare only via helpers in `lib/dates/` (they take the UI locale and the `Europe/Prague` zone); add a helper there rather than using `Date` ad hoc.
- Prefer `now()` / interval math in SQL for stored data.
