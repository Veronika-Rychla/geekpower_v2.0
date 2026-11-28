import type { QuizKind } from "@/lib/quizzes";
import { choiceBuilder } from "./choice-builder";
import type { QuizBuilder } from "./types";

/*
 * The quiz builder's form for each quiz kind. To add a kind, add its draft
 * shape to `QuizDraft`, an entry to `QUIZ_BUILDERS`, and its name and messages
 * to messages/*.json `quizBuilder` (see lib/quizzes.ts for the rest of the list).
 */
export const QUIZ_BUILDERS: Record<QuizKind, QuizBuilder> = {
  choice: choiceBuilder,
};
