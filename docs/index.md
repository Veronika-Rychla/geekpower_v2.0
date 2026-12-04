---
title: GeekPower overview
summary: What the app is, who uses it, and a map of every feature doc.
related: [organizations, auth, data-layer]
code: [app/, lib/, components/]
---

# GeekPower overview

GeekPower is an English-for-IT course app. Teachers write courses, lessons, Extras and the dictionary; students read the lessons a teacher unlocks for them and answer quizzes. The same app also serves the separate public website (geekpower.cz): its blog, its contact form and its lesson bookings.

The UI is in Czech (default) or English. Lesson content and blog posts are written in Czech only.

## Stack

React 19, TypeScript strict, Next.js 16 (App Router) as a fullstack app on Neon Postgres. Auth via NextAuth v5 (credentials + JWT), email via Resend, styling with Tailwind v4 + shadcn (Base UI primitives). Deployed on Netlify.

## Roles

- **Admin**: manages organizations and teachers, and can switch which org every page shows.
- **Teacher**: manages their org's courses, lessons, Extras, students, blog and announcements. Main-org teachers also handle bookings.
- **User** (student): reads the lessons unlocked for them and the published Extras.

## Feature docs

| Doc                                           | What it covers                                                  |
| --------------------------------------------- | --------------------------------------------------------------- |
| [architecture](architecture.md)               | The systems around the app and the paths inside it, as diagrams |
| [database](database.md)                       | Diagrams of every table, generated from Neon                    |
| [dashboard](dashboard.md)                     | The home page, announcements, contact messages                  |
| [students](students.md)                       | The students list, a student's page, unlocking                  |
| [organizations](organizations.md)             | Roles, orgs, the main org, org scoping of every query           |
| [auth](auth.md)                               | Sign-in, routing, invites, set/forgot/change password           |
| [i18n](i18n.md)                               | Czech/English UI, where the locale comes from                   |
| [data-layer](data-layer.md)                   | Neon, Drizzle, tables, where reads and actions live             |
| [courses-and-lessons](courses-and-lessons.md) | Courses, lessons, sections, unlocking, versions, ordering       |
| [extras](extras.md)                           | Topics outside courses, kept apart from lessons                 |
| [dictionary](dictionary.md)                   | The IT vocabulary at /dictionary, search and filters            |
| [practice](practice.md)                       | Spaced repetition of the words at /practice (FSRS)              |
| [mdx-and-quizzes](mdx-and-quizzes.md)         | How section MDX is compiled and validated; quizzes              |
| [bookings](bookings.md)                       | The website's lesson booking, availability, confirmations       |
| [emails](emails.md)                           | Every email the app sends, from where, and how                  |
| [notifications](notifications.md)             | Web Push events and preferences                                 |
| [bug-reports](bug-reports.md)                 | Bug reports from the user menu, handled by the Admin            |
| [pwa](pwa.md)                                 | The installable app and its service worker                      |
| [blog](blog.md)                               | Blog posts, the Markdown editor, image uploads                  |
| [image-cleanup](image-cleanup.md)             | The daily job deleting unused Cloudinary images                 |
| [public-api](public-api.md)                   | The website's JSON endpoints, CORS, caching, rate limits        |
| [design-system](design-system.md)             | shadcn components, color themes, password fields                |

## Pages not covered by a doc

- `/settings` holds the device notification switch, a teacher's notification events and the password change; see [notifications](notifications.md) and [auth](auth.md).

## About these docs

The Admin reads them in the app at `/docs` (user menu → Documentation; `app/docs/`, `lib/docs/`, `components/docs/`). Each file needs frontmatter with `title` and `summary`, and may list `related` doc slugs and `code` paths, shown under the doc. Links to another doc are written as `bookings.md` and become links to its page. A ` ```mermaid ` code block is drawn as a diagram: a click shows it at full size, where dragging with the left mouse button moves it, and another click fits it to the page again.
