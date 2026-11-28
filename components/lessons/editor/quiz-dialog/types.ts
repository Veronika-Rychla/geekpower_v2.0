import type { QuizDraft } from "@/components/lessons/editor/quiz-builders";

export interface EditingQuiz {
  id: string;
  draft: QuizDraft;
  /** Where the existing block sits in the text; null for a new quiz. */
  range: { start: number; end: number } | null;
}
