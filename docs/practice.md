---
title: Practice
summary: Spaced repetition of the dictionary's words at /practice, scheduled by FSRS (ts-fsrs), in both directions.
related: [dictionary, students, data-layer]
code:
  [
    app/practice/page.tsx,
    lib/practice/,
    lib/actions/practice/,
    lib/types/practice.ts,
    lib/dates/interval.ts,
    lib/db/schema/practice.ts,
    components/practice/,
    components/students/practice-stats-section.tsx,
    db/2026-12-practice.sql,
  ]
---

# Practice

`/practice` drills the [dictionary](dictionary.md)'s words like Anki: each word comes back just before the user would likely forget it. Everyone can practise, including teachers and the Admin, who can try it out. Each user's cards are their own.

## Cards and the scheduler

- A **card** is one word in one **direction**: `en_cs` (shows the English term, recall the Czech) or `cs_en` (the other way). A word has up to two cards per user.
- The schedule comes from **FSRS** (Free Spaced Repetition Scheduler, Anki's default) via the `ts-fsrs` package. It tracks each card's difficulty and stability and picks the next date so the chance of remembering is 90% (`request_retention: 0.9`), with fuzz so cards answered together don't all come back on the same day. The fuzz is seeded by the card (word, direction and its state) rather than the clock, ts-fsrs's default, so the interval a button shows is the one that gets saved. New cards go through ts-fsrs's default learning steps (1 and 10 minutes) before they get days.
- After revealing the answer the user rates it: **Again / Hard / Good / Easy** (1–4). Each button shows when the card would come back ("10 min", "3 d"; `formatInterval` in `lib/dates/`).
- `lib/practice/scheduler.ts` wraps ts-fsrs. It is the only file that imports it and it converts cards to and from `CardState` (dates as ISO strings). The browser uses it only to preview the buttons' intervals. The action that saves an answer runs it on the server, which is what counts.

## Which words

A user practises the org's words that belong to **no lesson**, or to a lesson they can open (`getLessons(user)`: a student's unlocked lessons, everything for a teacher). `practiceWordScope` (`lib/practice/scope.ts`) builds that condition, and the queue and the review action both use it. The lesson filter on the page (`?lessons=guid,…,none`) narrows it; "No lesson" is the `NO_LESSON` value, as in the dictionary's filter.

## A session

`getPracticeQueue` (`lib/practice/queue.ts`) builds today's session on the server:

1. **Due cards**: the user's cards due now, or within 20 minutes (Anki's "learn ahead"), oldest first.
2. **New cards**, up to 20 a day per user (`NEW_CARDS_PER_DAY`), counted from midnight Prague time by the answers to new cards in `word_reviews`. A word starts with `en_cs`. Its `cs_en` card only becomes new on a later day with no answer to that word yet (`lib/practice/new-cards.ts`), so "debug → ladit" isn't followed by "ladit → debug" a minute later (Anki's "bury siblings").

The browser then runs the session (`components/practice/review-session/`). It shows one card, Space or "Show answer" reveals it, and keys 1–4 or the buttons rate it. A card that comes back within 20 minutes (a learning step) goes back into the session and is shown again once due. When nothing else is left, the soonest one is shown early. "End session" or the last card returns to the overview, which reloads its counts.

## Saving an answer

`reviewWord` (`lib/actions/practice/review.ts`) reads the card and the user's open lessons, runs the scheduler, then writes in **one statement** (`save-review.ts`): a CTE upserts `progress.word_cards` and inserts the answer into `progress.word_reviews` from what it returned.

- The upsert selects the word through `practiceWordScope`, so a word of another org or a locked lesson saves nothing.
- It overwrites the card only if `reps` is still what the scheduler started from. If the card was answered in another tab in between, nothing is saved and the browser skips the card with a short note.
- `word_reviews` keeps the card as it was before each answer, the rating and the time taken (capped at 10 minutes). That's what FSRS's optimizer needs to fit personal parameters later.

Deleting a word or a user deletes their cards and answers (FK cascade).

## Stats

`getPracticeStats(userGuid, org)` (`lib/practice/stats.ts`) counts:

- cards started, cards learned (in the Review state) and cards due now
- the next due date
- answers in the last 7 days
- retention over 30 days: the share of answers to Review cards that weren't "Again"
- the last answer's date

The overview shows due, new, learned and answers in 7 days. A student's page (`/students/[guid]`, teachers only) shows that student's numbers in `PracticeStatsSection`; if the read fails, only that section shows an error.

## Flow: answering a card

```mermaid
sequenceDiagram
  actor User
  participant Session as ReviewSession (browser)
  participant Action as reviewWord
  participant FSRS as scheduler.ts (ts-fsrs)
  participant DB as Neon
  User->>Session: Space: reveal the answer
  Session->>FSRS: previewDues(card): interval per button
  User->>Session: rates it (1–4)
  Session->>Action: wordGuid, direction, rating, durationMs
  Action->>DB: SELECT the card, getLessons(user)
  Action->>FSRS: nextCard(card, now, rating)
  Action->>DB: one statement: upsert word_cards (word in scope, same reps) + INSERT word_reviews
  alt saved
    Action-->>Session: the new card
    Session->>Session: back into the session if due within 20 min
  else stale or out of scope
    Action-->>Session: stale
    Session-->>User: skips it with a note
  end
  Session-->>User: next card
```
