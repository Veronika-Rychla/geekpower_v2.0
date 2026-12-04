---
title: Students
summary: How teachers list, create and edit students, see their progress and unlock courses and lessons for them.
related: [auth, courses-and-lessons, organizations, practice]
code:
  [
    app/students/,
    components/students/,
    lib/lessons/students.ts,
    lib/lessons/student-counts.ts,
    lib/lessons/student-detail.ts,
    lib/actions/accounts/students.ts,
    components/admin/move-student-dialog.tsx,
  ]
---

# Students

A student is a user with role `User`. Only teachers and admins reach the students pages (`hasTeacherAccess`), and the "Students" nav link is shown only to them.

## The list

`/students` lists the org's students (`getStudents` in `lib/lessons/students.ts`): those who haven't set a password yet first, then by name. Each card (`components/students/student-card.tsx`) opens the student's page and shows the email and progress counts over published content in published courses. A student without a password also gets a "No password yet" badge and a **Send invite** button (the same invite dialog as on their page, see [auth](auth.md)).

The counts:

- unlocked lessons (in unlocked courses) of all lessons
- completed sections of all sections

"Create student" (`components/students/create-student-dialog.tsx`, `createStudent`) adds a student to the teacher's org. It emails nothing itself. With "Send an invite email" ticked (the default) the invite dialog opens next, then the student's page; unticked, the student's page opens straight away and the invite can be sent later from there (see [auth](auth.md)).

## A student's page

`/students/[studentGuid]` (`getStudentDetail` in `lib/lessons/student-detail.ts`) shows "Not found" for a guid outside the teacher's org.

The header (`components/students/student-header.tsx`) shows:

- the name, email and status. The status is `Active` or `Inactive`; an inactive user can't sign in, gets no password-reset email and no push notifications.
- "no password yet" and a **Send invite** button until the account has a password
- **Edit** (name, email, status; `updateUser`)
- **Move to organization**, for the Admin only (`components/admin/move-student-dialog.tsx`, `moveUserToOrganization`): pick the org, then confirm. It deletes the student's progress in the old org (see [organizations](organizations.md)).

## Practice

Below the header, `PracticeStatsSection` shows how the student practises the dictionary's words: words started, learned and due now, retention over 30 days, answers in 7 days and the last practice. A student who hasn't practised yet gets one line instead, and a failed read shows a short message there only. See [practice](practice.md).

## Unlocking

Below the practice numbers there's one box per course (`course-progress-section.tsx`), with one card per lesson (`lesson-progress-card/`):

1. A locked course shows only its title and **Unlock course** (`unlockCourse`); its lessons aren't listed.
2. An unlocked course is a collapsed box (`<details>`) showing how many of its lessons are unlocked; a click expands it to the lessons. Each locked lesson shows **Unlock** (`unlockLesson`), which sends the student a push notification.
3. An unlocked lesson shows when it was unlocked and which of its sections the student has finished, and when.

The rules behind this are in [courses-and-lessons](courses-and-lessons.md).
