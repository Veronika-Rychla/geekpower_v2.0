---
title: Emails
summary: The email catalog, every kind of email with its sender and recipient, editable drafts, and how failures are handled.
related: [auth, bookings, i18n]
code:
  [
    lib/email/,
    lib/email/catalog.ts,
    lib/email/drafts.ts,
    lib/email/transport.ts,
    lib/email/kinds/,
    components/email-dialog/,
  ]
---

# Emails

All email goes through `lib/email/`.

## How it's built

- `catalog.ts` lists every kind of email with its sender and what happens when sending fails.
- `sendEmail("<name>", input)` builds and sends one.
- Only `transport.ts` talks to Resend.
- Each kind is a builder in `kinds/` that turns its input into the content (no sending). Its texts live under `emails.<name>` in `messages/*.json`; `emails.common` holds the greeting, signatures and field labels.

## Editable emails

An editable email (invites, booking status) is built by the same builder for its dialog (`drafts.ts`), and the dialog's text replaces the standard one when it's sent. The dialogs are built on `components/email-dialog/`, with an `includeAutomaticPart` checkbox for the part the app adds (a set-password link, a call link…). The text is a react-hook-form form (`useEmailDialog`): reopening the dialog reloads the draft but keeps the fields the user edited, **Restore original text** goes back to the draft, and **Send** waits for a subject and a message.

## Senders

- info@ is `RESEND_FROM_EMAIL`: accounts and passwords. The app can also send from any address on its domain.
- veronika@ is `RESEND_WEBSITE_FROM_EMAIL`: what website visitors get from a person, and the inbox for new contact messages and bookings. Without it those go from `RESEND_FROM_EMAIL` and nobody is emailed.
- `EMAIL_REDIRECT_TO` (optional, never in production) sends every email to that address instead, with the real recipient in the subject.

## Every email

| Email             | From                                             | To          | Reply-To                     | When                                    |
| ----------------- | ------------------------------------------------ | ----------- | ---------------------------- | --------------------------------------- |
| `passwordReset`   | info@                                            | the user    | –                            | "Forgot password?"                      |
| `teacherInvite`   | info@                                            | new teacher | –                            | the Admin sends the invite              |
| `studentInvite`   | the teacher if on the sending domain, else info@ | new student | the teacher, when from info@ | a teacher sends the invite              |
| `bookingStatus`   | veronika@                                        | visitor     | –                            | a teacher confirms, declines or cancels |
| `bookingReceived` | info@                                            | visitor     | veronika@                    | a booking request is saved              |
| `bookingToInbox`  | info@                                            | veronika@   | visitor                      | a booking request is saved              |
| `contactReceived` | veronika@                                        | visitor     | –                            | a contact message is saved              |
| `contactToInbox`  | info@                                            | veronika@   | visitor                      | a contact message is saved              |

## Failures

Invites throw so their dialog shows a failure. Every other email is sent from `after()` and only logs one (`[email] <name> to <address> failed`, in the Netlify function logs).

## Adding an email

Follow the comment at the top of `catalog.ts`, and add it to the table above.
