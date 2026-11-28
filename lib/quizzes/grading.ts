import type { QuizDefinition } from "./definitions";

/** What `progress.interactions.response` holds for a choice quiz. */
export interface ChoiceQuizResponse {
  selectedId: string;
  correct: boolean;
}

/**
 * Checks a student's answer on the server. Returns null for an answer that
 * doesn't fit the quiz (e.g. an option id that doesn't exist).
 */
export function gradeQuiz(
  quiz: QuizDefinition,
  answer: unknown,
): { correct: boolean; response: ChoiceQuizResponse } | null {
  switch (quiz.kind) {
    case "choice": {
      if (
        typeof answer !== "string" ||
        !quiz.options.some((option) => option.id === answer)
      ) {
        return null;
      }
      const correct = answer === quiz.correctId;
      return { correct, response: { selectedId: answer, correct } };
    }
  }
}

/** Every quiz kind stores `correct` in its saved response. */
export function isResponseCorrect(response: unknown): boolean {
  return (
    (response as { correct?: unknown } | null | undefined)?.correct === true
  );
}
