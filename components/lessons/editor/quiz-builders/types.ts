import type { ComponentType } from "react";

import type { Dictionary } from "@/lib/dictionary";

export interface ChoiceQuizDraft {
  kind: "choice";
  question: string;
  options: string[];
  /** Index into `options`, or -1 when none is picked yet. */
  correctIndex: number;
}

export type QuizDraft = ChoiceQuizDraft;

export interface QuizFormProps<D extends QuizDraft = QuizDraft> {
  idPrefix: string;
  draft: D;
  onChange: (draft: D) => void;
}

export interface QuizBuilder<D extends QuizDraft = QuizDraft> {
  empty: () => D;
  /** Reads an existing quiz block back into a draft, or null if it can't. */
  fromMdx: (block: string) => D | null;
  toMdx: (draft: D, id: string) => string;
  /** A message (in `t`'s language) for the first problem, or null when the draft can be inserted. */
  validate: (draft: D, t: Dictionary["quizBuilder"]) => string | null;
  Form: ComponentType<QuizFormProps<D>>;
}
