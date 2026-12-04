import { QUIZ_BUILDERS } from "@/components/lessons/editor/quiz-builders";
import type { QuizKind } from "@/lib/quizzes";

export const KINDS = Object.keys(QUIZ_BUILDERS) as QuizKind[];

/**
 * The toolbar's ListChecks icon in the Markdown colors: the three lines (its 1st to 3rd
 * children) in the link color, the two check marks (4th, 5th) in the code color.
 */
export const QUIZ_ICON_CLASS =
  "[&>*]:stroke-(--md-link) [&>:nth-child(n+4)]:stroke-(--md-code)";
