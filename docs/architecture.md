---
title: Architecture
summary: The systems around the app and the main paths a request takes inside it, as two diagrams.
related: [data-layer, database, public-api, emails, notifications]
code:
  [
    proxy.ts,
    app/,
    lib/actions/,
    lib/guards.ts,
    app/database/index.ts,
    lib/db/,
    lib/email/,
    lib/notifications/,
    lib/public-api.ts,
  ]
---

# Architecture

Two levels, in the spirit of the [C4 model](https://c4model.com): first the systems the app talks to, then the main parts inside the app. The tables are in [database](database.md). Click a diagram to see it at full size.

## The app and the systems around it

```mermaid
flowchart TB
  people(["Admin, teachers, students<br/>browser or installed app"])
  visitor(["Website visitor"])

  app["GeekPower app<br/>Next.js on Netlify<br/>app.geekpower.cz"]
  web["Public website<br/>geekpower.cz"]

  neon[("Neon Postgres<br/>the only database")]
  resend["Resend<br/>email"]
  cloud["Cloudinary<br/>images"]
  push["Browser push services"]

  people --> app
  visitor --> web
  web -- "public API: blog, free slots,<br/>bookings, contact form" --> app
  app -- "SQL" --> neon
  app -- "every email" --> resend
  people -- "image uploads, signed by the app" --> cloud
  app -- "deletes unsent bug screenshots,<br/>daily cleanup of unused images" --> cloud
  sched["Netlify schedule"] -- "daily: /api/cron/cleanup-images" --> app
  app -- "Web Push" --> push
  push -- "notifications" --> people
  web -. "shared cookies on the parent domain:<br/>lang, gp-theme" .- app
```

- People use the app in a browser or as the installed app ([pwa](pwa.md)). The service worker only shows push notifications.
- The website has no database of its own: it reads and writes through the [public API](public-api.md). All of that data belongs to the main org ([organizations](organizations.md)).
- The website sends no email: the app sends all of it through Resend ([emails](emails.md)).
- Images go from the browser straight to Cloudinary. The app only signs the upload (`createImageUpload`), and the Markdown (or a bug report) stores the Cloudinary URL ([blog](blog.md), [bug-reports](bug-reports.md)). The app calls Cloudinary itself only to delete images: bug screenshots that were never sent, and once a day every image nothing uses any more ([image-cleanup](image-cleanup.md)).
- The language and the color theme are cookies on the parent domain, so a choice on either site applies on both ([i18n](i18n.md), [design-system](design-system.md)).

## Inside the app

```mermaid
flowchart TB
  browser["Signed-in browser"]
  website["Public website"]

  proxy["proxy.ts<br/>signed out: to /<br/>signed in: away from public pages"]
  pages["Pages<br/>app/**/page.tsx"]
  actions["Server actions<br/>lib/actions/*"]
  api["Public API routes<br/>app/api/*<br/>CORS, rate limits"]

  guards["lib/guards.ts<br/>user, role and org, read from the DB"]
  reads["Reads<br/>lib/data.ts, lib/lessons/, lib/extras/, …"]
  mdx["lib/mdx/lesson-mdx.ts<br/>compiles and checks sections"]
  db[("app/database: db (Drizzle)<br/>lib/db/schema<br/>Neon")]

  after["after the response: after()"]
  email["lib/email<br/>catalog → builder → transport"]
  notify["lib/notifications<br/>deliver"]

  browser --> proxy
  proxy --> pages
  proxy --> actions
  website --> api

  pages --> guards
  actions --> guards
  pages --> reads
  pages --> mdx
  actions --> mdx
  reads --> db
  actions --> db
  api --> db
  guards --> db

  actions --> after
  api --> after
  after --> email
  after --> notify
  email --> resend["Resend"]
  notify --> push["Web Push"]
```

- **Every request is scoped to an org.** Pages and actions get the user from `lib/guards.ts`, which reads the role and org from the database on each request, and every query filters by that org ([organizations](organizations.md)).
- **Pages read, actions write.** Pages are server components that call the read functions. Every change goes through a server action that checks the role itself, writes, and calls `revalidatePath` ([data-layer](data-layer.md)).
- **Slow work happens after the response.** Emails and push notifications are sent from `after()`, so a failure there is only logged and never fails the request. Invites are the exception: they're sent while the dialog waits, so it can show a failure ([emails](emails.md), [notifications](notifications.md)).
- **One MDX pipeline.** The section page, the editor's preview and save-time validation all use `lib/mdx/lesson-mdx.ts` ([mdx-and-quizzes](mdx-and-quizzes.md)).

## Flows

Step-by-step diagrams of the main flows live next to their feature:

- [A visitor books a lesson](bookings.md#flow-a-visitor-books-a-lesson), and [a teacher confirms, declines or cancels](bookings.md#flow-a-teacher-confirms-declines-or-cancels)
- [Inviting a student until they sign in](auth.md#flow-inviting-a-student-until-they-sign-in)
- [A student finishes a section](courses-and-lessons.md#flow-a-student-finishes-a-section)
- [A booking's statuses](bookings.md#confirm-decline-cancel)
