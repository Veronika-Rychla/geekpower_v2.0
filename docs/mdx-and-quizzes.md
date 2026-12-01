---
title: MDX rendering and quizzes
summary: The single MDX pipeline for sections (page, preview, validation) and how quizzes are written, graded and stored.
related: [courses-and-lessons, extras, blog]
code:
  [
    lib/mdx/lesson-mdx.ts,
    lib/mdx/remark-callouts.ts,
    lib/mdx/remark-lesson-components/,
    lib/quizzes/index.ts,
  ]
---

# MDX rendering and quizzes

## One compile pipeline

Every section compile (lessons and Extras) goes through `lib/mdx/lesson-mdx.ts`, so the page, the editor's live preview and save-time validation all accept the same thing. The preview is compiled on the server and rendered in the browser with `MDXRemote`.

JS is blocked (`blockJS: true`).

## Plugins

- remark-gfm
- remark-flexible-markers (`==highlight==`)
- `lib/mdx/remark-callouts.ts`: Obsidian-style `> [!info]- Title` callouts
- the blog's `remarkYoutube`: a bare YouTube URL on its own line becomes an embed

## Validation

`lib/mdx/remark-lesson-components/` rejects, with a position, anything that would otherwise fail silently:

- `{expressions}` (write `\{`)
- imports
- unknown components
- malformed quizzes

It also collects the quiz definitions.

## Writing a quiz

```mdx
<Quiz id="…" correct="b">
  <Question>…</Question>
  <Option id="a">…</Option>
  <Option id="b">…</Option>
</Quiz>
```

Markdown is allowed inside the parts. Teachers insert and edit quizzes with the editor's quiz builder; with the cursor inside an existing quiz, it edits that quiz and keeps its id.

## Grading and storage

- Answers are graded on the server by `answerQuiz`; the correct id never reaches the browser.
- Answers are stored in `progress.interactions` keyed by quiz `id`, so an id must stay unique within its section and keep the same value when the quiz is edited.
- A student can finish a section only after answering every quiz in it correctly, which `completeSublesson` enforces.
- In an Extra, `checkExtraQuiz` grades the same way but saves nothing (see [extras](extras.md)).

## Adding a quiz kind

Follow the checklist at the top of `lib/quizzes/index.ts`.
