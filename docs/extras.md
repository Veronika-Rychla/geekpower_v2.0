---
title: Extras
summary: Topics outside any course, readable by the whole org with no unlocking and nothing stored per user.
related: [courses-and-lessons, mdx-and-quizzes]
code:
  [
    lib/extras/,
    lib/actions/extras/,
    app/extra/,
    app/extra-editor/,
    components/sections/,
    db/2026-12-extras.sql,
  ]
---

# Extras

Extras are topics outside any course, such as "Job interview" with sections "Small talk" and "Introducing yourself". Tables: `content.extras`, `content.extra_sections`, `content.extra_section_versions`; schema in `db/2026-12-extras.sql`.

## Kept apart from lessons on purpose

Extras have their own tables, reads (`lib/extras/`) and actions (`lib/actions/extras/`). Don't merge them into the lesson tables.

## Who sees what

- Everyone in the org reads the published ones, with no unlocking.
- Students see only Extras with a published section.
- **Nothing is stored per user**: no progress, no finish button, no notifications.

## Pages

- Teachers manage them on `/extra` (edit mode, drag-and-drop for Extras and their sections).
- Teachers edit a section at `/extra-editor/[sectionGuid]` (or `/extra-editor/new?extra=<guid>`).
- Students read them at `/extra/[extraSlug]/[sectionSlug]`.

Extra titles aren't numbered, section titles are, and slugs are separate from lessons'.

## Shared with lesson sections

Slug rules, MDX validation, quizzes, the editor (it takes the save and version actions as props) and 10-version history work as for lesson sections (see [courses-and-lessons](courses-and-lessons.md)). A change to how sections are saved goes in both `lib/actions/lessons/` and `lib/actions/extras/`.

UI that both use lives in `components/sections/`: sidebar, teacher's card and section list, article.

## Quizzes in Extras

`checkExtraQuiz` grades the same way as for lessons but saves nothing. The answer lives in the component's state, so quizzes are empty again after a reload or leaving the section.
