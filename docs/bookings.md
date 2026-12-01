---
title: Bookings
summary: How website visitors book a 60-minute lesson in time the main org's teachers opened, and how teachers confirm, decline or cancel.
related: [emails, notifications, organizations]
code:
  [
    lib/bookings/,
    app/bookings/,
    app/api/booking_slots/,
    app/api/bookings/,
    components/bookings/,
    lib/actions/bookings/,
    db/2026-12-bookings.sql,
    db/2026-12-meeting-link.sql,
  ]
---

# Bookings

The website's `/book` form books a 60-minute lesson in a time the main org's teachers opened. Schema in `db/2026-12-bookings.sql`; logic in `lib/bookings/`.

## Who sees it

Only main-org teachers see any of it (`canManageBookings` / `requireBookingManager` in `lib/guards.ts`). See [organizations](organizations.md).

## Opening time

Teachers open one-hour cells (08:00–20:00) in the week grid at `/bookings/availability` (`setWeekAvailability`, Prague time via the calendar helpers in `lib/dates/`). A lesson can start at any open cell, at least 24 h ahead.

## The website's API

- `GET /api/booking_slots` returns the free slots (never cached).
- `POST /api/bookings` saves a request. It holds the slot as `pending`, and the `bookings_no_overlap` exclusion constraint rejects overlaps, so two visitors can't get the same time.

## After a request is saved

Emails are sent from `after()`; failures are only logged (see [emails](emails.md)):

- `bookingToInbox`: to the `RESEND_WEBSITE_FROM_EMAIL` inbox (veronika@) from info@, Reply-To the visitor
- `bookingReceived`: to the visitor, "the time is held", from info@, in the website's language

The website itself sends no email. Main-org teachers also get a push notification (see [notifications](notifications.md)).

## Confirm, decline, cancel

A booking's status moves like this (`BOOKING_TRANSITIONS` in `lib/actions/bookings/transitions.ts`):

```mermaid
stateDiagram-v2
  [*] --> pending: visitor books (POST /api/bookings)
  pending --> confirmed: teacher confirms
  pending --> declined: teacher declines
  confirmed --> cancelled: teacher cancels
```

Teachers confirm, decline or cancel at `/bookings` (`setBookingStatus`), which emails the visitor from veronika@ in the language they booked in (`bookingStatus`).

Each action opens a dialog with the email's subject, message and signature pre-filled (`getBookingEmailDraft`, `components/bookings/booking-email-dialog/`, built on `components/email-dialog/` like the invite). The teacher's edits are sent as plain text with web addresses linked; they aren't stored.

The app adds its own part unless the teacher unticks it (`includeAutomaticPart`):

- a confirmation: the call link, a Google Calendar link and an `.ics` file
- a decline or cancellation: a link to the website's booking page (`WEBSITE_URL`)

## The call link

The main org's permanent call link (`organizations.meeting_url`, `db/2026-12-meeting-link.sql`) is shown and edited at the top of `/bookings` (`components/bookings/meeting-link/`, `setMeetingUrl`). It's added to confirmations and their calendar entries. Without one, the standard text says the link will follow.
