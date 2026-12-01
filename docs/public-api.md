---
title: Public API for the website
summary: The unauthenticated JSON endpoints the public website calls, with their CORS, caching and rate limits.
related: [blog, bookings, dashboard]
code:
  [
    lib/public-api.ts,
    lib/rate-limit.ts,
    app/api/blog/,
    app/api/booking_slots/,
    app/api/bookings/,
    app/api/contact_form/,
  ]
---

# Public API for the website

The public website (geekpower.cz) is a separate app. It reads and writes the app's data only through these unauthenticated routes in `app/api/`:

| Route                | Method | What it does                                                                                                | Doc                       |
| -------------------- | ------ | ----------------------------------------------------------------------------------------------------------- | ------------------------- |
| `/api/blog`          | GET    | Published posts of the main org, without the full text. Query: `limit` (1–50, default 20), `offset`, `type` | [blog](blog.md)           |
| `/api/blog/[guid]`   | GET    | One published post, with the full Markdown                                                                  | [blog](blog.md)           |
| `/api/booking_slots` | GET    | Free 60-min slots in the next 4 weeks, soonest first (never cached)                                         | [bookings](bookings.md)   |
| `/api/bookings`      | POST   | A booking request                                                                                           | [bookings](bookings.md)   |
| `/api/contact_form`  | POST   | A contact message: `{ name, email, message, locale? }`, answers 201 `{ guid, createdAt }`                   | [dashboard](dashboard.md) |

Every route answers `OPTIONS` for the CORS preflight. `/api/auth/[...nextauth]` is NextAuth's own route, not part of this API.

## Shared helpers

Every route builds its responses with `lib/public-api.ts`:

- `publicJson(request, body, status, { cache })`: JSON with security headers (`nosniff`, `no-referrer`, `Vary: Origin`) and CORS.
- `publicPreflight(request)`: the `OPTIONS` answer.
- `rejectIfRateLimited(request, check?)`: a 429 with `Retry-After` when the caller's IP is over the limit, else `null`.

## CORS

Browsers may call the API only from origins in the `PUBLIC_API_ALLOWED_ORIGINS` env var (comma-separated, e.g. `https://geekpower.cz`; locally `http://localhost:5173`). Other origins get no CORS headers.

## Caching

Successful responses may be cached for 1 minute by browsers and the CDN, and then served stale for up to 10 minutes while refetching. Errors are never cached, and `/api/booking_slots` passes `{ cache: false }`.

## Rate limits

`lib/rate-limit.ts` is a fixed-window limiter kept in memory, keyed by the client IP (Netlify's `x-nf-client-connection-ip`, then `x-forwarded-for`, then `x-real-ip`).

| Limiter                                              | Limit                                       |
| ---------------------------------------------------- | ------------------------------------------- |
| reads (shared default)                               | 60 per minute                               |
| `POST /api/bookings`                                 | 5 per 10 minutes                            |
| `POST /api/contact_form`                             | 5 per 10 minutes                            |
| "Forgot password?" (server action, not an API route) | 10 per IP and 3 per email address, per hour |

It's best effort only: on serverless hosting each instance has its own counters, and they reset on cold starts. It stops one client hammering one instance, not a distributed attack.

## Writes

The POST routes cap the body at 16 KB, validate it with zod (a 400 lists the invalid `fields`), save the row in the main org, and send emails and push notifications from `after()`, so the visitor's response never waits for them.
