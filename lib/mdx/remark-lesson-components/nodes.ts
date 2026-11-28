import type { Node, Parent } from "unist";

import { QUIZ_PART_TAGS, QUIZ_TAGS } from "@/lib/quizzes";
import type { JsxElement } from "./types";

export const CHOICE_TAG = QUIZ_TAGS.choice;

export function isJsxElement(node: Node): node is JsxElement {
  return node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement";
}

export function hasChildren(node: Node): node is Parent {
  return Array.isArray((node as Parent).children);
}

/** Lowercase names (`div`, `br`) are plain HTML; capitalized ones are our components. */
export function isComponentName(name: string | null): name is string {
  return !!name && /^[A-Z]/.test(name);
}

/** `<Question>` or `<Option>`. */
export function isQuizPartName(name: string | null): boolean {
  return QUIZ_PART_TAGS.includes(name as (typeof QUIZ_PART_TAGS)[number]);
}
