---
title: Auth, routing and accounts
summary: NextAuth setup, which pages need a session, how accounts are created and invited, and password flows.
related: [organizations, emails, design-system]
code:
  [
    auth.ts,
    proxy.ts,
    lib/guards.ts,
    components/invite-dialog/,
    components/change-password-dialog/,
    app/set-password/,
    app/forgot-password/,
    lib/actions/accounts/,
  ]
---

# Auth, routing and accounts

## Session

`auth.ts` configures NextAuth v5 with credentials and JWT. The session carries `user.guid`, `user.role` and `user.locale`. Org membership is not trusted from the JWT: `lib/guards.ts` reads it from the DB per request (see [organizations](organizations.md)).

## Routing

`proxy.ts` (Next 16's replacement for `middleware.ts`):

- sends unauthenticated users to `/`
- sends authenticated users away from the public pages (`/`, `/forgot-password`, `/set-password`)
- excludes `app/manifest.ts`, `public/icons/` and `public/sw.js`, so they load signed out (see [pwa](pwa.md))

## Creating accounts and invites

There is no self-signup: teachers create students in their org and the Admin creates teachers.

Creating an account emails nothing; it opens the invite dialog (`components/invite-dialog/`, `getInviteEmailDraft`/`sendInvite`). The creator can rewrite the standard text before sending it with a set-password link that expires after 24h. The link is issued on sending, and left out if the creator unticks it (`includeAutomaticPart`, the checkbox every editable email has).

Who the invite comes from (see [emails](emails.md)):

- A teacher's invite of a student goes from the teacher's own address when it's on the domain `RESEND_FROM_EMAIL` sends from, else from info@ with Reply-To the teacher, and the dialog warns about it (`studentInvite`).
- The Admin's invite of a teacher goes from info@ (`teacherInvite`).

Until the account has a password, the student's page and the teacher's card on `/admin` offer "Send invite" again.

## Forgot password

"Forgot password?" sends the same kind of link with reset wording:

- only to active users
- rate-limited
- sent from `after()`, so the response doesn't reveal whether the email exists
- in the recipient's `users.locale`, falling back to the sender's locale

`password_reset_tokens.token` stores the token's SHA-256, never the raw token.

## Changing your password

Signed-in users of every role change their own password in a dialog on `/settings` (`components/change-password-dialog/`, `changePassword`). It asks for the current password first (checked on the server; a wrong one is an error on that field) and deletes their outstanding set-password links. Sessions on other devices stay signed in.
