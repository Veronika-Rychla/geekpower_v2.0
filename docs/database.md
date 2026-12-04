---
title: Database schema
summary: Diagrams of every table, column and foreign key, generated from the Neon database.
related: [data-layer, organizations, courses-and-lessons, extras]
code: [scripts/docs-db/, db/, lib/db/schema/]
---

# Database schema

Generated from the Neon database on 2026-12-04 by `npm run docs:db` (`scripts/docs-db/`). Don't edit it by hand: run it again after changing the schema.

Each diagram shows one area's tables with their columns (PK primary key, FK foreign key, UK unique), plus the tables they point at. `}o--||` means many rows point at one; `o|` means the link may be empty. Almost every table also points at `organizations`; those links are drawn only in the first diagram (see [data-layer](data-layer.md) and [organizations](organizations.md)).

## Organizations and accounts

See [organizations](organizations.md), [auth](auth.md), [dashboard](dashboard.md).

```mermaid
erDiagram
  organizations {
    uuid guid PK
    text name
    bool is_main
    timestamptz created_at
    text meeting_url "nullable"
  }
  users {
    uuid guid PK
    text email UK
    RoleEnum role "nullable"
    text password_hash "nullable"
    StatusEnum status "nullable"
    text first_name
    text last_name
    text locale "nullable"
    uuid organization_guid FK
  }
  password_reset_tokens {
    text token PK
    uuid user_guid FK
    timestamptz expires_at
    timestamptz created_at
  }
  announcements {
    uuid guid PK
    text title
    text body
    uuid author_guid FK
    timestamptz created_at
    timestamptz updated_at "nullable"
    text type
    uuid organization_guid FK
  }
  users }o--|| organizations : "organization_guid"
  password_reset_tokens }o--|| users : "user_guid"
  announcements }o--|| users : "author_guid"
  announcements }o--|| organizations : "organization_guid"
```

## Courses, lessons and progress

See [courses-and-lessons](courses-and-lessons.md), [students](students.md).

```mermaid
erDiagram
  content_courses["content.courses"] {
    uuid guid PK,UK
    uuid organization_guid FK,UK
    text slug UK
    text title
    text description
    int4 position UK
    bool is_draft
    timestamptz created_at
    timestamptz updated_at "nullable"
  }
  content_lessons["content.lessons"] {
    uuid guid PK
    text slug UK
    text title
    int4 position UK
    bool is_draft
    timestamptz created_at
    timestamptz updated_at "nullable"
    uuid organization_guid FK,UK
    uuid course_guid FK,UK
  }
  content_sublessons["content.sublessons"] {
    uuid guid PK
    uuid lesson_guid FK,UK
    text slug UK
    text title
    text body
    int4 position UK
    bool is_draft
    timestamptz created_at
    timestamptz updated_at "nullable"
    uuid updated_by FK "nullable"
  }
  content_sublesson_versions["content.sublesson_versions"] {
    uuid guid PK
    uuid sublesson_guid FK
    text title
    text body
    timestamptz saved_at
    uuid saved_by FK "nullable"
  }
  progress_courses["progress.courses"] {
    uuid user_guid FK,PK
    uuid course_guid FK,PK
    uuid unlocked_by FK "nullable"
    timestamptz unlocked_at
  }
  progress_lessons["progress.lessons"] {
    uuid user_guid FK,PK
    uuid lesson_guid FK,PK
    uuid unlocked_by FK "nullable"
    timestamptz unlocked_at
  }
  progress_sublessons["progress.sublessons"] {
    uuid user_guid FK,PK
    uuid sublesson_guid FK,PK
    timestamptz completed_at
  }
  progress_interactions["progress.interactions"] {
    uuid user_guid FK,PK
    uuid sublesson_guid FK,PK
    text interaction_id PK
    text type
    jsonb response
    timestamptz completed_at
  }
  content_lessons }o--|| content_courses : "course_guid, organization_guid"
  content_sublessons }o--o| users : "updated_by"
  content_sublessons }o--|| content_lessons : "lesson_guid"
  content_sublesson_versions }o--o| users : "saved_by"
  content_sublesson_versions }o--|| content_sublessons : "sublesson_guid"
  progress_courses }o--|| users : "user_guid"
  progress_courses }o--o| users : "unlocked_by"
  progress_courses }o--|| content_courses : "course_guid"
  progress_lessons }o--|| users : "user_guid"
  progress_lessons }o--|| content_lessons : "lesson_guid"
  progress_lessons }o--o| users : "unlocked_by"
  progress_sublessons }o--|| users : "user_guid"
  progress_sublessons }o--|| content_sublessons : "sublesson_guid"
  progress_interactions }o--|| users : "user_guid"
  progress_interactions }o--|| content_sublessons : "sublesson_guid"
```

## Extras

See [extras](extras.md).

```mermaid
erDiagram
  content_extras["content.extras"] {
    uuid guid PK
    uuid organization_guid FK,UK
    text slug UK
    text title
    int4 position UK
    bool is_draft
    timestamptz created_at
    timestamptz updated_at "nullable"
  }
  content_extra_sections["content.extra_sections"] {
    uuid guid PK
    uuid extra_guid FK,UK
    text slug UK
    text title
    text body
    int4 position UK
    bool is_draft
    timestamptz created_at
    timestamptz updated_at "nullable"
    uuid updated_by FK "nullable"
  }
  content_extra_section_versions["content.extra_section_versions"] {
    uuid guid PK
    uuid section_guid FK
    text title
    text body
    timestamptz saved_at
    uuid saved_by FK "nullable"
  }
  content_extra_sections }o--|| content_extras : "extra_guid"
  content_extra_sections }o--o| users : "updated_by"
  content_extra_section_versions }o--o| users : "saved_by"
  content_extra_section_versions }o--|| content_extra_sections : "section_guid"
```

## Dictionary

See [dictionary](dictionary.md).

```mermaid
erDiagram
  content_words["content.words"] {
    uuid guid PK
    uuid organization_guid FK
    text english
    text czech
    text pronunciation
    text definition
    _text examples
    uuid lesson_guid FK "nullable"
    text part_of_speech
    timestamptz created_at
    timestamptz updated_at "nullable"
    uuid updated_by FK "nullable"
    _text categories
    _text czech_alternatives
  }
  content_words }o--o| content_lessons : "lesson_guid"
  content_words }o--o| users : "updated_by"
  content_lessons["content.lessons"]
```

## Practice

See [practice](practice.md).

```mermaid
erDiagram
  progress_word_cards["progress.word_cards"] {
    uuid user_guid FK,PK
    uuid word_guid FK,PK
    text direction PK
    int2 state
    timestamptz due
    float8 stability
    float8 difficulty
    int4 scheduled_days
    int4 learning_steps
    int4 reps
    int4 lapses
    timestamptz last_review "nullable"
  }
  progress_word_reviews["progress.word_reviews"] {
    uuid guid PK
    uuid user_guid FK
    uuid word_guid FK
    text direction
    int2 rating
    int2 state
    timestamptz due
    float8 stability
    float8 difficulty
    int4 scheduled_days
    int4 learning_steps
    timestamptz reviewed_at
    int4 duration_ms
  }
  progress_word_cards }o--|| users : "user_guid"
  progress_word_cards }o--|| content_words : "word_guid"
  progress_word_reviews }o--|| users : "user_guid"
  progress_word_reviews }o--|| content_words : "word_guid"
  content_words["content.words"]
```

## Website: blog, contact messages and bookings

See [blog](blog.md), [dashboard](dashboard.md), [bookings](bookings.md).

```mermaid
erDiagram
  blog_posts {
    uuid guid PK
    text title
    text summary
    text message
    _text type
    bool is_draft
    int4 read_time
    uuid author_guid FK
    timestamptz created_at
    timestamptz updated_at "nullable"
    uuid organization_guid FK
  }
  contact_messages {
    uuid guid PK
    varchar name
    varchar email
    text message
    timestamptz created_at
    bool resolved
    uuid organization_guid FK
  }
  booking_availability {
    uuid organization_guid FK,PK
    timestamptz starts_at PK
    uuid created_by FK "nullable"
  }
  bookings {
    uuid guid PK
    uuid organization_guid FK
    timestamptz starts_at
    text name
    text email
    text course
    text level "nullable"
    _text goals
    text message "nullable"
    text locale
    text status
    timestamptz created_at
    timestamptz ends_at
  }
  blog_posts }o--|| users : "author_guid"
  booking_availability }o--o| users : "created_by"
```

## Push notifications

See [notifications](notifications.md).

```mermaid
erDiagram
  push_subscriptions {
    text endpoint PK
    uuid user_guid FK
    text p256dh
    text auth
    timestamptz created_at
  }
  notification_preferences {
    uuid user_guid FK,PK
    text event PK
    bool enabled
  }
  push_subscriptions }o--|| users : "user_guid"
  notification_preferences }o--|| users : "user_guid"
```

## Bug reports

See [bug-reports](bug-reports.md).

```mermaid
erDiagram
  bug_reports {
    uuid guid PK
    uuid reporter_guid FK "nullable"
    uuid organization_guid FK
    text title
    text description
    _text screenshots
    text page_url "nullable"
    text user_agent "nullable"
    text status
    text admin_note "nullable"
    timestamptz created_at
    timestamptz updated_at
  }
  bug_reports }o--o| users : "reporter_guid"
```
