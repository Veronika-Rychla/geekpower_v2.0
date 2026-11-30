<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# GeekPower

## Stack

React 19, TypeScript strict, Next.js 16 (App Router) as fullstack app connected to Neon DB. Auth via NextAuth v5 (credentials + JWT), email via Resend, styling with Tailwind v4 + shadcn (Base UI primitives).
<!-- Vitest + Testing Library, -->

## Commands

- `npm run dev`: dev server on http://localhost:3000
- `npm run build`: production build (also type-checks)
- `npm run lint`: ESLint (next core-web-vitals + typescript + prettier)
- `npx tsc --noEmit`: type check only
- `npx prettier --write <path>`: format

Required env (`.env`): `DATABASE_URL`, `AUTH_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `APP_URL` (used to build links in emails), `WEBSITE_URL` (the public website, for the "pick another time" link in booking emails; defaults to https://geekpower.cz), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (blog and lesson image uploads), `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (push notifications; none are sent without them, and the public key is read at build time).

## Code Style

- Use 2-space indentation
- Prefer named exports
- All API routes go in app/api/
- Use server actions instead of API routes where possible
- Dates travel through the app as ISO 8601 strings (they must be serializable to cross from server to client components). Convert DB `Date`s at the data layer with `toIso`/`toIsoOrNull`, and format or compare only via helpers in `lib/dates/` (they take the UI locale, `Europe/Prague` zone); add a helper there rather than using `Date` ad hoc. Prefer `now()`/interval math in SQL for stored data.
- No user-facing text in code: every UI string, form/action error and email lives in `messages/cs.json` and `messages/en.json` (same keys in both; `cs` is the source of the `Dictionary` type).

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

- **Languages**: the locale comes from the `lang` cookie (written on the parent domain by `lib/shared-cookie.ts`, so it's shared with the public website, which uses the same cookie), else the signed-in user's `users.locale` (carried in the JWT as `user.locale`), else `cs` (`getLocale` in `lib/dictionary.ts`). Server components and actions call `getDictionary()`/`getLocale()`; client components call `useDictionary()`/`useLocale()` from `components/i18n-provider.tsx` (the root layout passes the dictionary down). Fill `{placeholders}` with `fill()` from `lib/i18n.ts`. The switch is in the user menu (`components/language-switch/`; a standalone button when signed out): it writes the cookie and calls `saveLocale`, which stores `users.locale` and revalidates. "Forgot password?" emails go out in the recipient's `users.locale`, falling back to the sender's locale; invites are written in the sender's locale. Values stored in the DB (announcement/blog types, student status) stay English and are translated only for display.

- **Auth & routing**: `auth.ts` configures NextAuth; the session carries `user.guid` and `user.role`. `proxy.ts` (Next 16's replacement for `middleware.ts`) sends unauthenticated users to `/` and sends authenticated users away from the public pages (`/`, `/forgot-password`, `/set-password`). There is no self-signup: teachers create students in their org and the Admin creates teachers. Creating an account emails nothing; it opens the invite dialog (`components/invite-dialog/`, `getInviteEmailDraft`/`sendInvite`), where the creator can rewrite the standard text before sending it with a set-password link that expires after 24h (`lib/email/`, Resend). The link is issued on sending, and left out if the creator unticks it (`includeAutomaticPart`, the checkbox every editable email has). Until the account has a password, the student's page and the teacher's card on `/admin` offer "Send invite" again. "Forgot password?" sends the same kind of link with reset wording, only to active users, rate-limited, and sent from `after()` so the response doesn't reveal whether the email exists. `password_reset_tokens.token` stores the token's SHA-256, never the raw token. Signed-in users of every role change their own password in a dialog on `/settings` (`components/change-password-dialog/`, `changePassword`), which deliberately doesn't ask for the current one (being signed in is enough) and deletes their outstanding set-password links; sessions on other devices stay signed in.
- **Roles**: `Admin` | `Teacher` | `User` (student). Gate with `hasAdminAccess` / `hasTeacherAccess` from `lib/utils.ts` instead of comparing role strings. Teachers and admins see all of their org's courses and lessons; students see only lessons unlocked for them.
- **Organizations**: every user and every course, lesson, blog post, announcement and contact message belongs to exactly one org (`organization_guid`, schema in `db/2026-11-organizations.sql`). Teachers in the same org share everything; a solo teacher is an org of one. Sections, versions and progress are scoped through their lesson. **Every query a teacher or student triggers filters by `user.organizationGuid`** from `getCurrentUser()`/`require*()` in `lib/guards.ts` (read from the DB per request, not the JWT), and a row outside it is "Not found". The main org (`organizations.is_main`, GeekPower) owns the public website's blog (`/api/blog`, and `/blog` when signed out), all contact-form messages and all lesson bookings. Only the Admin manages orgs and teachers (`/admin`, `lib/organizations.ts`), moves teachers (their content stays) and students (their old org's progress is deleted) with `moveUserToOrganization`, and switches the org every page shows with the user menu's Organization submenu (`active-org` cookie, `setActiveOrganization`).
- **Data layer**: `app/database/index.ts` exports the Neon `sql` tagged template. It's raw SQL with no ORM and no migrations in the repo. The schema exists only in Neon; `lib/types/` documents the tables (`public.organizations`, `public.users` (incl. `locale`), `public.announcements`, `public.password_reset_tokens`, `public.blog_posts`, `public.contact_messages`, `public.booking_availability`, `public.bookings`, `content.courses`, `content.lessons`, `content.sublessons`, `content.sublesson_versions`, `progress.lessons`, `progress.sublessons`, `progress.interactions`). Reads live in `lib/data.ts`, `lib/lessons/` and `lib/announcements.ts`. All mutations are server actions in `lib/actions/`, grouped by feature and imported from `@/lib/actions`; each one checks the session/role itself and calls `revalidatePath`.
- **Courses and lessons live in the DB**: an org has courses (`content.courses`, schema in `db/2026-12-courses.sql`), each lesson belongs to exactly one of them (`course_guid`, which the foreign key keeps in the lesson's org), and a lesson has sections. A course has a title, `slug`, plain-text `description`, `position` and `is_draft`; a draft course hides all its lessons from students. There's no course enrolment: a student sees a published course when they've unlocked a published lesson in it. Only empty courses can be deleted. `content.lessons` and `content.sublessons` (a lesson's "sections" in the UI). Each one has a `guid`, a URL `slug`, a `title`, a `position` (the display order; lesson slugs are unique per org, because section URLs don't name the course; lesson positions are unique per course) and `is_draft` (drafts are hidden from students). Sections store their MDX in `body`. Progress tables reference content by guid with `ON DELETE CASCADE`, so renaming a slug is safe and deleting content deletes its progress. Display numbering ("01 - …") is computed in `lib/lessons/` over published items only, and lesson numbers restart in each course. `/courses` lists the courses and `/courses/[courseSlug]` a course's lessons (`/lessons` redirects to `/courses`). Teachers manage everything from those two pages (create/edit/delete courses, lessons and sections; new ones are added at the end; editing a lesson can move it to another course; all three are reordered by drag-and-drop, lessons only within their course and sections only within their lesson, via `reorderCourses`/`reorderLessons`/`reorderSublessons`, which renumber `position` in one transaction) and edit a section in the full-page editor at `/lesson-editor/[sublessonGuid]` (or `/lesson-editor/new?lesson=<guid>`, `components/lessons/editor/`). Saving a section whose title or body changed first copies the replaced content to `content.sublesson_versions` (newest 10 kept, trimmed in `updateSublesson`); the editor's History menu loads a version into the form, and saving it restores it.
- **MDX rendering**: every lesson compile goes through `lib/mdx/lesson-mdx.ts`, so the page, the editor's live preview (server-compiled, rendered in the browser with `MDXRemote`) and save-time validation all accept the same thing. JS is blocked (`blockJS: true`). The plugins are remark-gfm, remark-flexible-markers (`==highlight==`), `lib/mdx/remark-callouts.ts` (Obsidian-style `> [!info]- Title` callouts) and the blog's `remarkYoutube` (a bare YouTube URL on its own line becomes an embed). `lib/mdx/remark-lesson-components/` rejects, with a position, anything that would otherwise fail silently: `{expressions}` (write `\{`), imports, unknown components and malformed quizzes. It also collects the quiz definitions.
- **Quizzes**: `<Quiz id="…" correct="b"><Question>…</Question><Option id="a">…</Option>…</Quiz>`, with Markdown allowed inside the parts. Teachers insert and edit quizzes with the editor's quiz builder; with the cursor inside an existing quiz, it edits that quiz and keeps its id. Answers are graded on the server by `answerQuiz` (the correct id never reaches the browser) and stored in `progress.interactions` keyed by quiz `id`, so an id must stay unique within its section and keep the same value when the quiz is edited. Finishing the last section of a course's last lesson leads back to the course page. A student can finish a section only after answering every quiz in it correctly, which `completeSublesson` enforces. To add a quiz kind, follow the checklist at the top of `lib/quizzes/index.ts`.
- **Bookings**: the website's `/book` form books a 60-min lesson in a time the main org's teachers opened (schema in `db/2026-12-bookings.sql`). Teachers open one-hour cells (08:00–20:00) in the week grid at `/bookings/availability` (`setWeekAvailability`, Prague time via the calendar helpers in `lib/dates/`); a lesson can start at any open cell, 24 h ahead at least. The website reads `GET /api/booking_slots` (never cached) and posts `POST /api/bookings`; the request holds the slot as `pending` and the `bookings_no_overlap` exclusion constraint rejects overlaps, so two visitors can't get the same time. Teachers confirm, decline or cancel at `/bookings` (`setBookingStatus`), which emails the visitor in the language they booked in; a confirmation carries a Google Calendar link and an `.ics` file. Confirming, declining and cancelling each open a dialog with the email's subject, message and signature pre-filled (`getBookingEmailDraft`, `components/bookings/booking-email-dialog/`, built like the invite on `components/email-dialog/`), and the teacher's edits are sent as plain text with web addresses linked; they aren't stored, and the app adds its own part unless the teacher unticks it (`includeAutomaticPart`): a confirmation's call link, calendar link and `.ics` file, or a decline's or cancellation's link to the website's booking page. The main org's permanent call link (`organizations.meeting_url`, `db/2026-12-meeting-link.sql`) is shown and edited at the top of `/bookings` (`components/bookings/meeting-link/`, `setMeetingUrl`) and added to confirmations and their calendar entries; without one, the standard text says the link will follow. Only main-org teachers see any of it (`canManageBookings`/`requireBookingManager` in `lib/guards.ts`). Logic lives in `lib/bookings/`.
- **Installable app (PWA)**: `app/manifest.ts` and `public/icons/` (the mascot from `app/icon.svg` on the default background; the maskable one keeps it inside the central 80%) let phones add the app to the home screen. Both are excluded from `proxy.ts` so they load signed out. The status bar follows the picked theme through the `theme-color` meta tag (`generateViewport` in `app/layout.tsx`, `lib/theme/save.ts`). The service worker (`public/sw.js`, also excluded from `proxy.ts`) only handles push notifications: it has no fetch handler, so nothing is cached or works offline. The user menu's "Install app" item (`components/install-app/`) opens the browser's install prompt where there is one, else shows the steps for iOS or Android; it's hidden in the installed app and on computers without a prompt. A browser tab can't reliably tell that the app is installed, so on Android Chromium without a prompt the steps start with a note that it likely is.
- **Push notifications**: Web Push (`web-push`, schema in `db/2026-12-notifications.sql`). `lib/notifications/events.ts` lists every event and its audience: a contact message or booking request goes to the main org's teachers, a student finishing a section or lesson to their org's teachers, an unlocked lesson to the student. Admins count as teachers of their own org (not the one they've switched to). Each is sent from `after()` through `deliver`, which never throws, picks active users who haven't switched the event off, and writes the text in each recipient's `users.locale` (else `cs`). To add an event, follow the comment at the top of `events.ts`. A notification is turned on per device (`push_subscriptions`; `components/notifications/`) and off again on log out; everyone turns a device on at `/settings` (linked from the user menu), where teachers also choose events for all their devices (`notification_preferences`, no row means on). A section counts only the first time it's finished, and the one that completes a lesson sends just the lesson notification to teachers who have that on.
- **Markdown editor**: `components/markdown-editor/` (toolbar, textarea with Cloudinary image upload, write/preview tabs) is shared by the blog and lesson editors.
- **Blog**: posts are Markdown in `blog_posts.message`, written in the full-page editor (`/blog/new`, `/blog/[guid]/edit`, `components/blog/editor/`). The public JSON API in `app/api/blog/` serves them to the separate public website, which renders them with a copy of `components/blog/markdown/` + `lib/mdx/remark-callouts.ts` + `app/markdown.css`, so keep that renderer self-contained and change both sites together. A bare YouTube URL in its own paragraph becomes an embed, and a single newline is a line break (remark-breaks). Images (blog and lessons) are uploaded from the browser straight to Cloudinary with parameters signed by the `createImageUpload(folder)` action (`lib/cloudinary.ts`), and the Markdown stores the absolute Cloudinary URL.

## Design system

shadcn components (style `base-vega`, built on `@base-ui/react`, lucide icons) live in `components/ui/`; add new ones with the shadcn CLI. Use `cn()` from `lib/utils.ts` for class merging and `formatDateTime()` from `lib/dates/` for showing timestamps.

Password fields use `components/password-input/` (`NewPasswordFields` is the new-password-twice pair): a button drawn as the mascot's glasses (eyes shut until hovered or the text shows) reveals the text, and the blindfolded mascot (`components/mascot/guard-robot/`) takes the blindfold off. Wrap the form's card in `GuardedBox`: he hides behind it and steps out while any of its passwords shows (one robot per box, as on the login and set-password pages).

Colors come from the color theme, shared with the public website: `app/globals.css` defines the website's default palette as `--theme-*` variables and derives every shadcn token from them, so use the tokens (`bg-background`, `text-primary`, …) or `var(--theme-*)`, never hard-coded colors. The theme picker (`components/theme-picker/`, opened from the user menu under the user's name in the header, or a palette button when signed out) saves the six picked colors in the `gp-theme` cookie on the parent domain, and the website does the same, so a pick on either site applies on both. An inline `<head>` script applies it before first paint and drops the `dark` class for a light background. `lib/theme/` mirrors `geekpower_website/lib/theme.ts` (cookie format, presets, ramp math), so change both together.

<!-- - No hard-coded colors, px values or inline styles. -->

## Testing

No test framework is configured yet. Verify changes with `npm run lint` and `npm run build`.

<!-- - Every new component gets a `*.test.tsx` next to it.
- Test behavior, not implementation. Run `npm test` before finishing. -->

## Done means

<!-- `npm run lint && npm run typecheck && npm test` all pass. -->
