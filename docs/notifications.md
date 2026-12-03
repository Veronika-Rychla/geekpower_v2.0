---
title: Push notifications
summary: Web Push events, who receives each one, and how users turn devices and events on or off.
related: [pwa, bookings, courses-and-lessons, i18n, bug-reports]
code:
  [
    lib/notifications/events.ts,
    lib/notifications/,
    components/notifications/,
    lib/actions/notifications/,
    public/sw.js,
    db/2026-12-notifications.sql,
  ]
---

# Push notifications

Web Push via `web-push`; schema in `db/2026-12-notifications.sql`. Nothing is sent without `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` (the public key is read at build time).

## Events and audiences

`lib/notifications/events.ts` lists every event and its audience:

- a contact message or booking request → the main org's teachers
- a student finishing a section or lesson → their org's teachers
- an unlocked lesson → the student
- a bug report → every Admin, whichever org it came from (see [bug-reports](bug-reports.md))

Admins count as teachers of their own org (not the one they've switched to).

A section counts only the first time it's finished, and the one that completes a lesson sends just the lesson notification to teachers who have that on.

## Delivery

Each event is sent from `after()` through `deliver`, which:

- never throws
- picks active users who haven't switched the event off
- writes the text in each recipient's `users.locale` (else `cs`)

## Devices and preferences

- A notification is turned on per device (`push_subscriptions`; `components/notifications/`) and off again on log out.
- Everyone turns a device on at `/settings` (linked from the user menu).
- Teachers also choose events there, for all their devices (`notification_preferences`; no row means on). Bug reports are listed only to Admins (`teacherEvents(isMain, isAdmin)`).

The service worker that shows them is `public/sw.js` (see [pwa](pwa.md)).

## Rotating the VAPID keys

Generate a new pair (`npx web-push generate-vapid-keys`), set both env vars and redeploy (the public key is read at build time). Devices subscribed with the old key don't need turning on again:

- The push service refuses sends signed with the new key (401/403), and `sendPush` forgets those devices like expired ones.
- On any page a signed-in user opens, `KeepPushCurrent` (in the user menu) calls `renewIfRotated` (`renew.ts`): when this device's subscription was made with another key (`push-key.ts`), it subscribes again with the current one and saves it for the signed-in user (`replacePushSubscription`). `/settings` goes through the same call.

A device whose owner doesn't open the app gets nothing until they do.

## Adding an event

Follow the comment at the top of `events.ts`.
