import { fill } from "@/lib/i18n";
import {
  CHOICE_MAX_OPTIONS,
  CHOICE_MIN_OPTIONS,
  type ChoiceOption,
} from "@/lib/quizzes";
import { innerText, stringAttribute } from "./element-readers";
import type { JsxElement, LessonContext } from "./types";

/** Validates the `<Option>`s of the choice quiz `id`. */
export function parseChoiceOptions(
  context: LessonContext,
  element: JsxElement,
  parts: JsxElement[],
  id: string,
): ChoiceOption[] {
  const { m } = context;
  const options: ChoiceOption[] = [];
  for (const part of parts.filter((p) => p.name === "Option")) {
    const optionId = stringAttribute(context, part, "id");
    if (!optionId) {
      context.file.fail(fill(m.optionId, { id }), part);
    }
    if (options.some((option) => option.id === optionId)) {
      context.file.fail(fill(m.duplicateOption, { id, optionId }), part);
    }
    const text = innerText(context, part);
    if (!text) {
      context.file.fail(fill(m.emptyOption, { id, optionId }), part);
    }
    options.push({ id: optionId, text });
  }
  if (
    options.length < CHOICE_MIN_OPTIONS ||
    options.length > CHOICE_MAX_OPTIONS
  ) {
    context.file.fail(
      fill(m.optionCount, {
        id,
        min: CHOICE_MIN_OPTIONS,
        max: CHOICE_MAX_OPTIONS,
        count: options.length,
      }),
      element,
    );
  }
  return options;
}
