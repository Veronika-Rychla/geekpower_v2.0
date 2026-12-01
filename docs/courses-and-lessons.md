---
title: Courses, lessons and sections
summary: The course → lesson → section content tree, drafts, unlocking for students, version history, ordering and editing.
related: [mdx-and-quizzes, extras, notifications, data-layer]
code:
  [
    lib/lessons/,
    lib/actions/courses/,
    lib/actions/lessons/,
    components/lessons/editor/,
    components/sections/,
    app/courses/,
    app/lesson-editor/,
    db/2026-12-courses.sql,
    db/2026-12-course-unlocks.sql,
  ]
---

# Courses, lessons and sections

## The content tree

An org has courses (`content.courses`). Each lesson (`content.lessons`) belongs to exactly one course (`course_guid`; the foreign key keeps it in the lesson's org). A lesson has sections (`content.sublessons`, called "sections" in the UI), which store their MDX in `body`.

- A course has a title, `slug`, plain-text `description`, `position` and `is_draft`.
- Lessons and sections each have a `guid`, a URL `slug`, a `title`, a `position` (display order) and `is_draft`.
- Lesson slugs are unique per org, because section URLs don't name the course. Lesson positions are unique per course.

Schema: `db/2026-12-courses.sql`.

## Drafts

Drafts are hidden from students. A draft course hides all its lessons from students.

## Unlocking for students

A teacher unlocks a course for a student on the student's page (`unlockCourse`, `progress.courses`, schema in `db/2026-12-course-unlocks.sql`), then unlocks its lessons one by one. `unlockLesson` refuses a lesson of a locked course.

A student sees:

- a published lesson only when both it and its course are unlocked
- a published course when they can see a lesson in it

Unlocking a lesson sends the student a push notification (see [notifications](notifications.md)).

## Progress

Progress tables reference content by guid with `ON DELETE CASCADE`, so renaming a slug is safe and deleting content deletes its progress. Finishing a section requires answering every quiz in it correctly (see [mdx-and-quizzes](mdx-and-quizzes.md)). Finishing the last section of a course's last lesson leads back to the course page.

## Numbering

Display numbering ("01 - …") is computed in `lib/lessons/` over published items only. Lesson numbers restart in each course.

## Pages

- `/courses` lists the courses; `/courses/[courseSlug]` a course's lessons. `/lessons` redirects to `/courses`.
- Teachers manage everything from those two pages: create, edit and delete courses, lessons and sections. New ones are added at the end; editing a lesson can move it to another course. Only empty courses can be deleted.
- Courses, lessons and sections are reordered by drag-and-drop: lessons only within their course and sections only within their lesson, via `reorderCourses` / `reorderLessons` / `reorderSublessons`, which renumber `position` in one transaction.

## Section editor

Teachers edit a section in the full-page editor at `/lesson-editor/[sublessonGuid]` (or `/lesson-editor/new?lesson=<guid>`), in `components/lessons/editor/`. It uses the shared Markdown editor (see [blog](blog.md)) and the quiz builder.

## Version history

Saving a section whose title or body changed first copies the replaced content to `content.sublesson_versions`. The newest 10 are kept, trimmed in `updateSublesson`. The editor's History menu loads a version into the form, and saving it restores it.

Extras sections work the same way, so a change to how sections are saved goes in both `lib/actions/lessons/` and `lib/actions/extras/` (see [extras](extras.md)).
