---
title: Dictionary
summary: The org's IT vocabulary at /dictionary, searched and filtered in the browser; teachers add, edit and delete words.
related: [courses-and-lessons, organizations, data-layer, practice]
code:
  [
    app/dictionary/page.tsx,
    lib/words.ts,
    lib/types/words.ts,
    lib/actions/words/,
    components/words/,
    db/2026-12-words.sql,
    db/2026-12-word-categories.sql,
    db/2026-12-word-czech-alternatives.sql,
  ]
---

# Dictionary

`/dictionary` is a list of IT terms with their Czech translation. In code a dictionary entry is a **word** (`lib/words.ts`, `components/words/`, `content.words`), so it isn't confused with the i18n `Dictionary` from `lib/dictionary.ts`. Schema in `db/2026-12-words.sql`, with `category` turned into `categories` by `db/2026-12-word-categories.sql` and `czech_alternatives` added by `db/2026-12-word-czech-alternatives.sql`.

## A word

| Field                | What it holds                                                                                                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `english`            | The English term, required                                                                                                                                                                        |
| `czech`              | Its main Czech translation, required                                                                                                                                                              |
| `czech_alternatives` | Other Czech translations (`text[]`, up to 10). In the form, "Add alternative" under the Czech input adds one more input each time; blank ones are dropped. The card shows them after the main one |
| `pronunciation`      | An IPA transcript such as `/ˈdiː.bʌɡ/`, optional                                                                                                                                                  |
| `definition`         | Plain text, optional                                                                                                                                                                              |
| `examples`           | Example sentences (`text[]`), entered one per line in the form                                                                                                                                    |
| `lesson_guid`        | The lesson it belongs to, or null for a dictionary-only word. The form lists the lessons under their course's title, which can't be picked itself                                                 |
| `categories`         | The fields of IT (`text[]`, at least one): `WORD_CATEGORIES` (general, frontend, backend, QA, security…), picked in a multi-select (`MultiSelect`) in the form                                    |
| `part_of_speech`     | `PARTS_OF_SPEECH` (noun, verb, adjective, …, phrase, abbreviation)                                                                                                                                |

- `categories` and `part_of_speech` are stored in English and translated only for display (`words.categories`, `words.partsOfSpeech` in `messages/`). The DB doesn't check them, so a value is added in `lib/types/words.ts` and both message files only.
- Deleting a lesson keeps its words and sets `lesson_guid` to null.
- Length limits are in `lib/types/words.ts`, checked by the form, the action (`lib/actions/words/schema.ts`) and the DB.

## Who sees what

Everyone in the org sees every word of the org; nothing is unlocked and nothing is stored per user here. Each user's practice of the words (spaced repetition) is stored separately, see practice.md.

- The page loads the words with `getWords(org)` and the lessons this user can open with `getLessons(user)`. A word whose lesson the user can't open (a student's locked or draft lesson) is shown without its lesson, so no hidden lesson title leaks.
- **Teachers** also get a "New" button and edit and delete buttons on each word. `createWord`, `updateWord` and `deleteWord` (`lib/actions/words/`) need a teacher, touch only rows of the teacher's org, and reject a lesson of another org.

## Search and filters

All words come to the browser once; `WordBrowser` filters them there (`components/words/word-browser/lib.ts`):

- the search matches the English term, the Czech term or its alternatives, or the definition, ignoring case and diacritics ("zavislost" finds "závislost")
- the field, part of speech and lesson multi-selects (`MultiSelect`; the lesson one also has "No lesson" and lists the lessons under their course, where ticking the course picks all its lessons). They stay one line high (`singleLine`): what doesn't fit becomes "+N", and hovering lists everything picked. Nothing picked means any; otherwise a word must match one of the picked values in each, and a word with several fields matches when any of them is picked

The search, filters and word list are `WordResults`, shared with the lesson dictionary below.

## A lesson's dictionary

On a course page (`/courses/[courseSlug]`), each lesson's card has a "Lesson dictionary" button (`components/words/lesson-words-dialog.tsx`). It opens a dialog with only that lesson's words: the same search and field and part-of-speech filters, without the lesson filter, and read-only even for teachers. The dialog keeps the height it opened with, so it doesn't jump while filtering shortens the list. The page reads the words with `getWordsByLesson(org, lessonGuids)` (`lib/words.ts`) for the lessons the user can open; if that read fails, the buttons are left out and the lessons still show. Saving or deleting a word revalidates `/courses` as well as `/dictionary`.

## Pronunciation

The speaker button next to a term (`SpeakButton`) reads it aloud with the browser's speech synthesis, in an American English voice when the device has one. A browser without speech synthesis opens Google Translate with the term instead. Nothing is sent to a server of ours.

## Flow: a teacher adds a word

```mermaid
sequenceDiagram
  actor Teacher
  participant Form as WordForm (browser)
  participant Action as createWord
  participant DB as Neon
  Teacher->>Form: fills in the word, examples one per line
  Form->>Action: WordInput (examples as an array)
  Action->>Action: requireTeacher, validate (wordSchema)
  Action->>DB: lesson in the teacher's org?
  Action->>DB: INSERT content.words
  Action-->>Form: success, revalidatePath("/dictionary")
  Form-->>Teacher: dialog closes, the list shows the word
```
