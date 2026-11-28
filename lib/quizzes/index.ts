/*
 * Quizzes inside lesson MDX. Shared by the server (parsing, grading) and the
 * editor (quiz builder), so it must stay free of server-only imports.
 *
 * A new quiz kind needs: a definition type in `QuizDefinition`, a tag in
 * `QUIZ_TAGS`, a branch in `gradeQuiz`, a parser in
 * `lib/mdx/remark-lesson-components/`, a renderer for the lesson page and
 * the editor preview, and a builder in `components/lessons/editor/quiz-builders/`.
 */

export {
  type ChoiceOption,
  type ChoiceQuizDefinition,
  type QuizDefinition,
  type QuizKind,
  QUIZ_TAGS,
  QUIZ_PART_TAGS,
  QUIZ_ID_PATTERN,
  CHOICE_MIN_OPTIONS,
  CHOICE_MAX_OPTIONS,
} from "./definitions";
export {
  type ChoiceQuizResponse,
  gradeQuiz,
  isResponseCorrect,
} from "./grading";
export { escapeMdxText, unescapeMdxText, optionId } from "./mdx-text";
export { choiceQuizToMdx, choiceQuizFromMdx } from "./choice-mdx";
export { findQuizBlockAt, newQuizId } from "./blocks";
