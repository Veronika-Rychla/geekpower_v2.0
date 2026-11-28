import {
  CHOICE_MIN_OPTIONS,
  choiceQuizFromMdx,
  choiceQuizToMdx,
  optionId,
} from "@/lib/quizzes";
import { fill } from "@/lib/i18n";
import { ChoiceQuizForm } from "./choice-quiz-form";
import type { ChoiceQuizDraft, QuizBuilder } from "./types";

export const choiceBuilder: QuizBuilder<ChoiceQuizDraft> = {
  empty: () => ({
    kind: "choice",
    question: "",
    options: ["", "", ""],
    correctIndex: -1,
  }),
  fromMdx: (block) => {
    const quiz = choiceQuizFromMdx(block);
    if (!quiz) return null;
    return {
      kind: "choice",
      question: quiz.question,
      options: quiz.options.map((option) => option.text),
      correctIndex: quiz.options.findIndex(
        (option) => option.id === quiz.correctId,
      ),
    };
  },
  toMdx: (draft, id) => {
    const options = draft.options.map((text, index) => ({
      id: optionId(index),
      text,
    }));
    return choiceQuizToMdx({
      kind: "choice",
      id,
      question: draft.question,
      options,
      correctId: optionId(draft.correctIndex),
    });
  },
  validate: (draft, { choice: t }) => {
    if (!draft.question.trim()) return t.needQuestion;
    if (draft.options.length < CHOICE_MIN_OPTIONS)
      return fill(t.needOptions, { min: CHOICE_MIN_OPTIONS });
    if (draft.options.some((option) => !option.trim())) return t.emptyOption;
    if (draft.correctIndex < 0 || draft.correctIndex >= draft.options.length)
      return t.needCorrect;
    return null;
  },
  Form: ChoiceQuizForm,
};
