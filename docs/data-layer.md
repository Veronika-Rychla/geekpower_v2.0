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

### One action, one atomic write

Whatever the user does with one click is saved completely or not at all. If an action wrote twice and failed in between, the data would be half changed: a token consumed with no password set, account edits saved but the move to another org not.

- **Several rows or tables:** one statement where you can, a data-modifying CTE or `UPDATE … FROM` (`setPassword` consumes the token and stores the password in one statement), else `sql.transaction([...])` (`moveUserToOrganization` deletes a student's progress and moves them; `setWeekAvailability`; the reorder actions).
- **Work between the writes:** the Neon HTTP driver sends a transaction as one batch, so it can't run code between its statements. Hash, compile and validate first, then write.
- **One action per change:** the client calls one server action for one change. When a form changes more than one thing (a teacher's details and their org), the action takes all of it (`updateTeacher`).
- **Checks:** put a check that guards a write into the write's `WHERE` (`createBooking`'s open slot, `deleteCourse`'s "no lessons", `createLesson`'s course in the org), not a separate `SELECT` before it, which another request can overtake. A rule that must hold when requests arrive at the same moment needs a constraint in the database (the bookings' exclusion constraint). When no constraint can express it, take a lock first in the same transaction (`pg_advisory_xact_lock`, see `createBooking`): the following statements then see what the other request committed.
- **Side effects outside the database:** emails and push notifications can't be rolled back, so they go after the write commits, usually in `after()`, and a failure there doesn't undo it.

## Dates

Dates travel through the app as ISO 8601 strings, because they must be serializable to cross from server to client components.

- Convert DB `Date`s at the data layer with `toIso` / `toIsoOrNull`.
- Format or compare only via helpers in `lib/dates/` (they take the UI locale and the `Europe/Prague` zone); add a helper there rather than using `Date` ad hoc.
- Prefer `now()` / interval math in SQL for stored data.
