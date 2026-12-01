---
title: Students
summary: How teachers list, create and edit students, see their progress and unlock courses and lessons for them.
related: [auth, courses-and-lessons, organizations]
code:
  [
    app/students/,
    components/students/,
    lib/lessons/students.ts,
    lib/lessons/student-detail.ts,
    lib/actions/accounts/students.ts,
    components/admin/move-student-dialog.tsx,
  ]
---

# Students

A student is a user with role `User`. Only teachers and admins reach the students pages (`hasTeacherAccess`), and the "Students" nav link is shown only to them.

## The list

`/students` lists the org's students, sorted by name (`getStudents` in `lib/lessons/students.ts`). Each card shows the email and progress counts over published content in published courses:

- unlocked lessons (in unlocked courses) of all lessons
- completed sections of all sections

"Create student" (`components/students/create-student-dialog.tsx`, `createStudent`) adds a student to the teacher's org. It emails nothing: the invite dialog opens next, then the student's page (see [auth](auth.md)).

## A student's page

`/students/[studentGuid]` (`getStudentDetail` in `lib/lessons/student-detail.ts`) shows "Not found" for a guid outside the teacher's org.

The header (`components/students/student-header.tsx`) shows:

- the name, email and status. The status is `Active` or `Inactive`; an inactive user can't sign in, gets no password-reset email and no push notifications.
- "no password yet" and a **Send invite** button until the account has a password
- **Edit** (name, email, status; `updateUser`)
- **Move to organization**, for the Admin only (`components/admin/move-student-dialog.tsx`, `moveUserToOrganization`). It deletes the student's progress in the old org (see [organizations](organizations.md)).

## Unlocking

Below the header there's one section per course (`course-progress-section.tsx`), with one card per lesson (`lesson-progress-card/`):

1. A locked course shows **Unlock course** (`unlockCourse`). Its lessons can't be unlocked yet.
2. In an unlocked course, each locked lesson shows **Unlock** (`unlockLesson`), which sends the student a push notification.
3. An unlocked lesson shows when it was unlocked and which of its sections the student has finished, and when.

The rules behind this are in [courses-and-lessons](courses-and-lessons.md).
