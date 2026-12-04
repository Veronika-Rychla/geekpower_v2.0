---
title: Data layer
summary: Neon Postgres through Drizzle, the schema files, the list of tables, where reads and server actions live, and how dates travel.
related: [organizations, courses-and-lessons, extras]
code:
  [
    app/database/index.ts,
    lib/db/,
    drizzle.config.ts,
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

`app/database/index.ts` exports `db`, [Drizzle](https://orm.drizzle.team) over the Neon HTTP driver (`drizzle-orm/neon-http`). Every query uses Drizzle's query builder with the tables from `lib/db/schema/`. Set `DB_LOG=1` to print each query.

### The schema

The schema lives in Neon, and it's changed by hand: `db/*.sql` holds the scripts that were run for each feature (a history, not migrations). After changing it, update the table in `lib/db/schema/` in the same commit, and run `npm run docs:db`, which redraws [database](database.md).

- `lib/db/schema/` has one file per area, with the columns and primary keys, and comments for the rules that matter to the code. CHECKs, indexes, foreign keys and the bookings' exclusion constraint are only in Neon (see [database](database.md)).
- Columns are camelCase in TypeScript and snake_case in the database (`firstName: text("first_name")`).
- A text column with a fixed set of values is typed with the constant from `lib/types/` (`text({ enum: BOOKING_STATUSES })`).
- `npm run db:pull` (`drizzle.config.ts`) reads the schema from Neon into `.drizzle-pull/` (gitignored), to compare with `lib/db/schema/`. Never run `drizzle-kit push` or `migrate`: they would drop what Drizzle doesn't know.
- `lib/types/` has the app's own types (what crosses to the client, with ISO dates), not the tables. A row's type is `typeof table.$inferSelect`.

### Writing queries

- `progress.courses`, `progress.lessons` and `progress.sublessons` share their names with tables in `content`, and Drizzle names a column by its table only (`"lessons"."guid"`). In a query that has both, `alias()` one of them (`lib/lessons/student-counts.ts`).
- A JS array put into `sql``` becomes a list of parameters (`($1, $2)`). Wrap it in `sql.param()` for one Postgres array (`lib/actions/reorder-statements.ts`). `inArray()`and`.values()` handle arrays themselves.
- `INSERT … SELECT` (`.insert(table).select(...)`) must select every column, in the schema's order, defaults included; `field()` in `lib/db/queries.ts` wraps each value (`createLesson`, `createBooking`).
- Drizzle wraps a failed query's error in `DrizzleQueryError`. Read the Postgres code with `pgErrorCode()` from `lib/db` (`isUniqueViolation`).
- `lib/db/queries.ts` also has `mainOrganizationGuid()` (a subquery) and `nextPosition()` (`MAX(position) + 1`).

## Tables

- `public`: `organizations`, `users` (incl. `locale`), `announcements`, `password_reset_tokens`, `blog_posts`, `contact_messages`, `booking_availability`, `bookings`, `push_subscriptions`, `notification_preferences`
- `content`: `courses`, `lessons`, `sublessons`, `sublesson_versions`, `extras`, `extra_sections`, `extra_section_versions`, `words`
- `progress`: `courses`, `lessons`, `sublessons`, `interactions`, `word_cards`, `word_reviews`

## Reads

Reads live in `lib/data.ts`, `lib/lessons/`, `lib/extras/`, `lib/words.ts`, `lib/practice/` and `lib/announcements.ts`. Every read a teacher or student triggers filters by their org (see [organizations](organizations.md)).

## Mutations

All mutations are server actions in `lib/actions/`, grouped by feature and imported from `@/lib/actions`. Each one checks the session/role itself and calls `revalidatePath`.

Each action file starts with `"use server"` and `index.ts` has no directive. Every export of a `"use server"` file is callable from the browser, so helpers shared between action files go in a file without the directive.

### One action, one atomic write

Whatever the user does with one click is saved completely or not at all. If an action wrote twice and failed in between, the data would be half changed: a token consumed with no password set, account edits saved but the move to another org not.

- **Several rows or tables:** one statement where you can, a data-modifying CTE (`db.$with(...)`) or `UPDATE … FROM` (`.update().from()`; `setPassword` consumes the token and stores the password in one statement), else `db.batch([...])`, which runs as one transaction (`moveUserToOrganization` deletes a student's progress and moves them; `setWeekAvailability`; the reorder actions; saving a section with its version). `db.transaction()` throws on this driver.
- **Work between the writes:** the Neon HTTP driver sends a batch as one request, so it can't run code between its statements. Hash, compile and validate first, then write. A later statement in the batch sees what the earlier ones wrote, and the first sees the rows as they were (`saveSublesson` copies the old content before updating it).
- **One action per change:** the client calls one server action for one change. When a form changes more than one thing (a teacher's details and their org), the action takes all of it (`updateTeacher`).
- **Checks:** put a check that guards a write into the write's `WHERE` (`createBooking`'s open slot, `deleteCourse`'s "no lessons", `createLesson`'s course in the org), not a separate `SELECT` before it, which another request can overtake. A rule that must hold when requests arrive at the same moment needs a constraint in the database (the bookings' exclusion constraint). When no constraint can express it, take a lock first in the same transaction (`pg_advisory_xact_lock`, see `createBooking`): the following statements then see what the other request committed.
- **Side effects outside the database:** emails and push notifications can't be rolled back, so they go after the write commits, usually in `after()`, and a failure there doesn't undo it.

## Dates

Dates travel through the app as ISO 8601 strings, because they must be serializable to cross from server to client components.

- Convert DB `Date`s at the data layer with `toIso` / `toIsoOrNull`. Schema columns read as `Date`; a computed `sql`` value reads as Postgres text unless it has `.mapWith(column)`, and the two helpers accept both.
- Format or compare only via helpers in `lib/dates/` (they take the UI locale and the `Europe/Prague` zone); add a helper there rather than using `Date` ad hoc.
- Prefer `now()` / interval math in SQL for stored data.
