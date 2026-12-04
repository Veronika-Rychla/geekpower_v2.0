<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# GeekPower

## Stack

React 19, TypeScript strict, Next.js 16 (App Router) as fullstack app connected to Neon DB through Drizzle ORM. Auth via NextAuth v5 (credentials + JWT), email via Resend, styling with Tailwind v4 + shadcn (Base UI primitives).
<!-- Vitest + Testing Library, -->

## Commands

- `npm run dev`: dev server on http://localhost:3000
- `npm run build`: production build (also type-checks)
- `npm run lint`: ESLint (next core-web-vitals + typescript + prettier)
- `npx tsc --noEmit`: type check only
- `npx prettier --write <path>`: format
- `npm run docs:db`: regenerate `docs/database.md` from the Neon schema (read-only)
- `npm run db:pull`: read the Neon schema into `.drizzle-pull/` (gitignored) to compare with `lib/db/schema/` (read-only)

Required env (`.env`): `DATABASE_URL`, `AUTH_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (info@: accounts and passwords; the app can also send from any address on its domain), `RESEND_WEBSITE_FROM_EMAIL` (veronika@: sends what website visitors get from a person and receives new contact messages and bookings; without it those go from `RESEND_FROM_EMAIL` and nobody is emailed), `EMAIL_REDIRECT_TO` (optional, never in production: every email goes to this address instead, its real recipient in the subject), `APP_URL` (used to build links in emails), `WEBSITE_URL` (the public website, for the "pick another time" link in booking emails; defaults to https://geekpower.cz), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (blog and lesson image uploads), `CRON_SECRET` (the daily image cleanup; without it the cleanup route refuses every call), `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (push notifications; none are sent without them, and the public key is read at build time), `PUBLIC_API_ALLOWED_ORIGINS` (comma-separated origins allowed to call the public API from a browser).

## Code Style

- Use 2-space indentation
- Prefer named exports
- All API routes go in app/api/
- Use server actions instead of API routes where possible
- Dates travel through the app as ISO 8601 strings (they must be serializable to cross from server to client components). Convert DB `Date`s at the data layer with `toIso`/`toIsoOrNull`, and format or compare only via helpers in `lib/dates/` (they take the UI locale, `Europe/Prague` zone); add a helper there rather than using `Date` ad hoc. Prefer `now()`/interval math in SQL for stored data.
- No user-facing text in code: every UI string, form/action error and email lives in `messages/cs.json` and `messages/en.json` (same keys in both; `cs` is the source of the `Dictionary` type).
- Gate with `hasAdminAccess` / `hasTeacherAccess` from `lib/utils.ts` instead of comparing role strings.
- Use `cn()` from `lib/utils.ts` for class merging and `formatDateTime()` from `lib/dates/` for showing timestamps.
- Colors come from the theme tokens (`bg-background`, `text-primary`, …) or `var(--theme-*)`, never hard-coded colors. Add shadcn components with the shadcn CLI.

## Small files

Files should be small enough to review one at a time. About 100 lines is a soft maximum, not a target, and smaller is better. When a file grows, split it instead of letting it get longer. Stories, tests and fixtures don't count.

- A component made of several parts becomes a folder named after it. Each part with its own job (a row, a header, a skeleton) gets its own kebab-case file, and `index.ts` re-exports only what other code imports, so callers keep importing `@/components/bookings/booking-list`:

  ```
  components/bookings/booking-list/
    index.ts             export { BookingList } from "./booking-list";
    booking-list.tsx     BookingList: empty state, the list
    booking-row.tsx      BookingRow, with its small BookingTags helper
    booking-message.tsx  the visitor's message
    constants.ts         status styles
    lib.ts               displayStatus, label
  ```

  The same goes for a `lib.ts` or a `lib/<topic>.ts`: when it grows, it becomes a folder (`lib/`, `lib/<topic>/`) with one file per topic and an `index.ts` that re-exports them (see `lib/dates/`).

- Small helper components (a few lines, used by one component) stay in the file that uses them.
- Split by what the code does or shows (header, list, row, footer), never at an arbitrary line. Constants go to `constants.ts`, pure functions to `lib.ts`, and state or effects that get large go to a `use-*.ts` hook. UI text stays in `messages/` (see Code Style).
- The same applies to server code: when server actions or data reads grow, split them by use case into a folder behind an `index.ts` (see `lib/actions/`: `lessons/reorder.ts`, `bookings/status.ts`). Each action file starts with `"use server"` and `index.ts` has no directive. Every export of a `"use server"` file is callable from the browser, so helpers shared between action files go in a file without the directive.
- `page.tsx`, `layout.tsx` and `route.ts` keep their names: when one grows, move its parts to `components/` and its logic to `lib/`.
- ESLint's `max-lines` (`eslint.config.mjs`) fails above 100 lines, not counting blank lines and comments. Split the file rather than raising the limit. `components/ui/` is exempt: it's shadcn CLI output.

## Structure

<!-- app/features/<name>/{components,hooks,api,__tests__} -->

Shared UI lives in `components/*`. Never duplicate it.

## Architecture

GeekPower is an English-for-IT course app. The UI is in Czech (default) or English; lesson content and blog posts are written in Czech only.

How each feature works is documented in `docs/`, one Markdown file per feature (`docs/index.md` is the overview). **Before changing a feature, read its doc. After every change, update the docs and their diagrams in the same commit** wherever they no longer match the code:

- the feature's doc, when behavior, file names, functions or rules it describes changed
- its Mermaid diagrams: the flow diagrams (`## Flow: …` sections), state diagrams, and `docs/architecture.md` when a step, a participant, a service or a path between them changed
- `docs/database.md`, by running `npm run docs:db` after any schema change (never by hand); a new table also goes into a group in `scripts/docs-db/groups.mjs`
- a new feature gets its own doc (with frontmatter, see `docs/index.md`), a row in `docs/index.md` and a row in the table below

| Doc                           | Read it before touching                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `docs/index.md`               | the `/docs` page itself (`lib/docs/`, `components/docs/`), a doc's frontmatter                                    |
| `docs/architecture.md`        | how the app, the website and the outside services connect                                                         |
| `docs/database.md`            | generated by `npm run docs:db`: run it after any schema change, never edit it                                     |
| `docs/dashboard.md`           | `/dashboard`, announcements, contact messages                                                                     |
| `docs/students.md`            | `/students`, a student's page, unlock buttons                                                                     |
| `docs/organizations.md`       | roles, orgs, the main org, `lib/guards.ts`, `/admin`                                                              |
| `docs/auth.md`                | `auth.ts`, `proxy.ts`, accounts, invites, password flows                                                          |
| `docs/i18n.md`                | locale, `messages/`, the language switch                                                                          |
| `docs/data-layer.md`          | Drizzle, `lib/db/`, tables, `lib/types/`, `db/`, where reads and actions live                                     |
| `docs/courses-and-lessons.md` | courses, lessons, sections, unlocking, versions, ordering, the lesson editor                                      |
| `docs/extras.md`              | Extras                                                                                                            |
| `docs/dictionary.md`          | `/dictionary`, words (`lib/words.ts`, `components/words/`)                                                        |
| `docs/practice.md`            | `/practice`, spaced repetition (`lib/practice/`, `ts-fsrs`), practice stats on a student's page                   |
| `docs/mdx-and-quizzes.md`     | `lib/mdx/`, section validation, quizzes                                                                           |
| `docs/bookings.md`            | bookings, availability, the booking API                                                                           |
| `docs/emails.md`              | anything in `lib/email/` (it has the table of every email)                                                        |
| `docs/notifications.md`       | push notifications                                                                                                |
| `docs/bug-reports.md`         | bug reports (`/bug-reports`, the "Report a bug" dialog)                                                           |
| `docs/pwa.md`                 | manifest, icons, `public/sw.js`, "Install app"                                                                    |
| `docs/blog.md`                | blog, the Markdown editor, Cloudinary uploads                                                                     |
| `docs/image-cleanup.md`       | the daily Cloudinary cleanup, `lib/image-cleanup/`, `netlify/functions/`, anywhere a new column stores image URLs |
| `docs/public-api.md`          | `lib/public-api.ts`, `lib/rate-limit.ts`, any route the website calls                                             |
| `docs/design-system.md`       | `components/ui/`, themes, password fields                                                                         |

Rules that hold everywhere, even when you don't open a doc:

- **Every query a teacher or student triggers filters by `user.organizationGuid`** from `getCurrentUser()`/`require*()` in `lib/guards.ts`; a row outside it is "Not found".
- All mutations are server actions in `lib/actions/`, imported from `@/lib/actions`; each checks the session/role itself and calls `revalidatePath`.
- **One user action is one atomic write.** When it changes several rows or tables, do it in one statement (a CTE, `UPDATE … FROM`) or `db.batch([...])`, never as consecutive `await db…` calls, and never as two server actions the client calls one after the other: a failure between them leaves half a change. The Neon driver can't keep a transaction open across awaits, so do the work in between (hashing, compiling) before the write. Emails and push notifications can't be rolled back, so send them after it commits (`after()`). Put a check that guards a write into the write's `WHERE`, not a separate `SELECT` before it. See `docs/data-layer.md`.
- All queries go through Drizzle (`db` from `@/app/database`, tables from `@/lib/db/schema`). The schema exists only in Neon (no migrations in the repo): change it with SQL in `db/`, then update `lib/db/schema/` to match. Never run `drizzle-kit push` or `migrate`.
- Extras are kept apart from lessons on purpose: never merge them into the lesson tables. A change to how sections are saved goes in both `lib/actions/lessons/` and `lib/actions/extras/`.
- Anything that shows fetched data must handle all four states: loading, success, success with an empty dataset, and error. A failed fetch must never break the whole page; only the part that needs the data degrades (hidden, or a short message).
- Every section compile goes through `lib/mdx/lesson-mdx.ts`.
- All email goes through `sendEmail` and `lib/email/catalog.ts`; only `transport.ts` talks to Resend.
- Change these together with the public website (`geekpower_website`): the blog renderer (`components/blog/markdown/`, `lib/mdx/remark-callouts.ts`, `app/markdown.css`) and `lib/theme/`.

<!-- - No hard-coded colors, px values or inline styles. -->

## Testing

No test framework is configured yet. Verify changes with `npm run lint` and `npm run build`.

<!-- - Every new component gets a `*.test.tsx` next to it.
- Test behavior, not implementation. Run `npm test` before finishing. -->

## Done means

- `npm run lint` and `npm run build` pass.
- The docs and diagrams in `docs/` match the change (see Architecture), or nothing they describe changed.

<!-- `npm run lint && npm run typecheck && npm test` all pass. -->

## General

- answer concisely.
