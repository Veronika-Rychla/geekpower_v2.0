---
title: Image cleanup
summary: A daily Netlify scheduled function deletes Cloudinary images that no post, section, version or bug report uses any more.
related: [blog, bug-reports, architecture, courses-and-lessons]
code:
  [
    netlify/functions/cleanup-images.mts,
    app/api/cron/cleanup-images/route.ts,
    lib/image-cleanup/,
    lib/cloudinary/,
  ]
---

# Image cleanup

Images go to Cloudinary as soon as they're picked ([blog](blog.md), [bug-reports](bug-reports.md)), before anything is saved. An image deleted from a post's text, or put into a post or section that's never saved, stays on Cloudinary. A daily job deletes those.

The bug report form already deletes its own unsent screenshots right away ([bug-reports](bug-reports.md)). The job also catches the ones it misses, for example when the tab was closed with the form open.

## When an image counts as unused

`cleanUpUnusedImages` (`lib/image-cleanup/cleanup.ts`) lists every image in the `blog`, `lessons` and `bug-reports` folders (`listImages`, Cloudinary's Admin API). `findUnusedImages` (`unused.ts`) then keeps, in one SQL query, the images that are:

- older than a week (`blog`, `lessons`: a writer may still be working on an unsaved post or section) or a day (`bug-reports`), and
- not mentioned in any blog post, lesson or Extra section, **earlier section version** (they can be restored), or bug report.

An image is matched by its public ID (`blog/abc123`) anywhere in the text, so any form of its URL counts as a use. Lesson and Extra images share the `lessons` folder.

Each run deletes at most 100 images (`destroyImageById`, which also purges the CDN) so it stays within the function's time limit; the rest go the next day. A failed delete is logged and retried the next day.

## Flow: the daily cleanup

```mermaid
sequenceDiagram
  participant N as Netlify schedule
  participant F as cleanup-images function
  participant R as /api/cron/cleanup-images
  participant C as Cloudinary
  participant DB as Neon
  N->>F: @daily (production deploy only)
  F->>R: POST, Authorization: Bearer CRON_SECRET
  R->>C: list images (blog, lessons, bug-reports)
  R->>DB: which are old enough and mentioned nowhere?
  R->>C: destroy each unused image (max 100)
  R-->>F: report per folder
```

## Running it by hand

The route needs `CRON_SECRET` (set it in Netlify's environment variables; without it the route answers 401 and nothing runs). `?dryRun=1` only reports what would be deleted:

```sh
curl -X POST -H "Authorization: Bearer $CRON_SECRET" "https://app.geekpower.cz/api/cron/cleanup-images?dryRun=1"
```

Netlify runs scheduled functions only on the published production deploy, never in `next dev` or deploy previews. Its log is under Logs → Functions → cleanup-images.
