import { QUIZ_BUILDERS } from "@/components/lessons/editor/quiz-builders";
import type { QuizKind } from "@/lib/quizzes";

export const KINDS = Object.keys(QUIZ_BUILDERS) as QuizKind[];
