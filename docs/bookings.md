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
- One email can wait on only one upcoming lesson at a time ("already_pending"). `createBooking` (`lib/bookings/create.ts`) checks and inserts in one transaction that first takes a lock on the email (`pg_advisory_xact_lock`), so two requests sent at the same moment from one address can't both get through. A unique index can't do this: a request whose time passed unanswered stays `pending`, and an index can't compare with `now()`.

## After a request is saved

Emails are sent from `after()`; failures are only logged (see [emails](emails.md)):

- `bookingToInbox`: to the `RESEND_WEBSITE_FROM_EMAIL` inbox (veronika@) from info@, Reply-To the visitor
- `bookingReceived`: to the visitor, "the time is held", from info@, in the website's language

The website itself sends no email. Main-org teachers also get a push notification (see [notifications](notifications.md)).

## Confirm, decline, cancel

A booking's status moves like this (`BOOKING_TRANSITIONS` in `lib/actions/bookings/transitions.ts`):

```mermaid
stateDiagram-v2
  [*] --> pending: visitor books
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

The main org's permanent call link (`organizations.meeting_url`, `db/2026-12-meeting-link.sql`) is shown and edited at the top of `/bookings` (`components/bookings/meeting-link/`, `setMeetingUrl`). The form and the action check the link with the same `meetingUrlSchema` (`lib/actions/bookings/meeting-url-schema.ts`): https only, and an address typed without `https://` gets it added. It's added to confirmations and their calendar entries. Without one, the standard text says the link will follow.

## Flow: a visitor books a lesson

The website's server posts the form to the app (`geekpower_website/lib/booking-action.ts` → `app/api/bookings/route.ts` → `createBooking` in `lib/bookings/create.ts`).

```mermaid
sequenceDiagram
  actor V as Visitor
  participant W as Website server
  participant API as POST /api/bookings
  participant DB as Neon
  participant AF as after()
  participant T as Main-org teachers
  participant R as Resend

  V->>W: picks a free time on /book, sends the form
  W->>API: name, email, startsAt, locale, …
  API->>API: rate limit, 16 KB cap, zod
  API->>DB: one transaction: lock the email, check it, INSERT
  Note over API,DB: INSERT as pending only if this email waits on no upcoming lesson, the hour is open and 24 h ahead
  alt this email already waits on an upcoming lesson
    API-->>W: 409 already_pending
  else it doesn't
    alt not open, or overlaps another booking (bookings_no_overlap)
      API-->>W: 409 slot_taken
    else saved
      API-->>W: 201 guid, startsAt
      W-->>V: the time is held
      API->>AF: after the response
      AF->>T: push: new booking request
      AF->>R: bookingToInbox to veronika@, Reply-To the visitor
      AF->>R: bookingReceived to the visitor
    end
  end
```

## Flow: a teacher confirms, declines or cancels

```mermaid
sequenceDiagram
  actor T as Teacher
  participant UI as /bookings dialog
  participant SA as Server actions
  participant DB as Neon
  participant AF as after()
  participant R as Resend

  T->>UI: Confirm (or Decline, Cancel)
  UI->>SA: getBookingEmailDraft(guid, status)
  SA-->>UI: subject, message, signature in the visitor's language
  T->>UI: edits the text, keeps or unticks the app's part
  UI->>SA: setBookingStatus(guid, status, text)
  SA->>SA: requireBookingManager, check the text
  SA->>DB: meeting_url (confirming only)
  SA->>DB: UPDATE status, only from pending (confirm, decline) or confirmed (cancel)
  alt the booking had moved on already
    SA-->>UI: error, nothing changes
  else updated
    SA-->>UI: success, /bookings and /dashboard revalidate
    SA->>AF: after the response
    AF->>R: bookingStatus from veronika@: the text, plus call link, calendar link and .ics, or a link to pick another time
  end
```

Declining or cancelling frees the hour, so the website offers it again.
