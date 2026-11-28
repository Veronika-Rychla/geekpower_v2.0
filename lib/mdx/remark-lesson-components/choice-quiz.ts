import { fill } from "@/lib/i18n";
import { QUIZ_ID_PATTERN } from "@/lib/quizzes";
import { parseChoiceOptions } from "./choice-options";
import { innerText, quizParts, stringAttribute } from "./element-readers";
import { CHOICE_TAG } from "./nodes";
import type { JsxElement, LessonContext } from "./types";

/** Validates a choice quiz and adds it to `context.quizzes`. */
export function parseChoiceQuiz(context: LessonContext, element: JsxElement) {
  const { m, quizIds } = context;
  const id = stringAttribute(context, element, "id");
  if (!id || !QUIZ_ID_PATTERN.test(id)) {
    context.file.fail(fill(m.badId, { tag: CHOICE_TAG }), element);
  }
  if (quizIds.has(id)) {
    context.file.fail(fill(m.duplicateId, { id }), element);
  }
  quizIds.add(id);

  const parts = quizParts(context, element);
  const questions = parts.filter((part) => part.name === "Question");
  if (questions.length !== 1) {
    context.file.fail(fill(m.oneQuestion, { tag: CHOICE_TAG, id }), element);
  }
  const question = innerText(context, questions[0]);
  if (!question) {
    context.file.fail(fill(m.emptyQuestion, { id }), questions[0]);
  }

  const options = parseChoiceOptions(context, element, parts, id);

  const correctId = stringAttribute(context, element, "correct");
  if (!correctId || !options.some((option) => option.id === correctId)) {
    context.file.fail(fill(m.correct, { id }), element);
  }

  context.quizzes.push({ kind: "choice", id, question, options, correctId });
}
