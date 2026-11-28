import type { Node } from "unist";

import { fill } from "@/lib/i18n";
import { hasChildren, isJsxElement, isQuizPartName } from "./nodes";
import type { JsxElement, LessonContext } from "./types";

/** The Markdown between an element's tags, straight from the source. */
export function innerText(context: LessonContext, element: JsxElement): string {
  const first = element.children[0]?.position?.start.offset;
  const last = element.children.at(-1)?.position?.end.offset;
  return first === undefined || last === undefined
    ? ""
    : context.source.slice(first, last).trim();
}

export function stringAttribute(
  context: LessonContext,
  element: JsxElement,
  name: string,
): string | undefined {
  for (const attribute of element.attributes) {
    if (attribute.type !== "mdxJsxAttribute" || attribute.name !== name)
      continue;
    if (typeof attribute.value !== "string") {
      context.file.fail(
        fill(context.m.plainAttribute, { tag: element.name ?? "", name }),
        element,
      );
    }
    return attribute.value;
  }
  return undefined;
}

/** `<Question>`/`<Option>` children, looking through the paragraphs MDX may wrap them in. */
export function quizParts(
  context: LessonContext,
  quiz: JsxElement,
): JsxElement[] {
  const parts: JsxElement[] = [];
  const walk = (node: Node) => {
    for (const child of hasChildren(node) ? node.children : []) {
      if (isJsxElement(child) && isQuizPartName(child.name)) {
        parts.push(child);
      } else if (child.type === "paragraph") {
        walk(child);
      } else if (!(
        child.type === "text" &&
        "value" in child &&
        String(child.value).trim() === ""
      )) {
        context.file.fail(
          fill(context.m.onlyParts, { tag: quiz.name ?? "" }),
          child,
        );
      }
    }
  };
  walk(quiz);
  return parts;
}
