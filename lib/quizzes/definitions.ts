export interface ChoiceOption {
  id: string;
  /** Raw Markdown, as written between the `<Option>` tags. */
  text: string;
}

/** Single-choice question: exactly one option is correct. */
export interface ChoiceQuizDefinition {
  kind: "choice";
  id: string;
  /** Raw Markdown, as written between the `<Question>` tags. */
  question: string;
  options: ChoiceOption[];
  correctId: string;
}

export type QuizDefinition = ChoiceQuizDefinition;

export type QuizKind = QuizDefinition["kind"];

/** The MDX component name of each quiz kind. */
export const QUIZ_TAGS: Record<QuizKind, string> = {
  choice: "Quiz",
};

/** Components allowed only inside a quiz. */
export const QUIZ_PART_TAGS = ["Question", "Option"] as const;

export const QUIZ_ID_PATTERN = /^[\w-]{1,64}$/;

export const CHOICE_MIN_OPTIONS = 2;

export const CHOICE_MAX_OPTIONS = 8;
