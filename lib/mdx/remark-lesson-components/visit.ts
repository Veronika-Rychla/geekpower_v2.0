import type { Node } from "unist";

import { fill } from "@/lib/i18n";
import { parseChoiceQuiz } from "./choice-quiz";
import {
  CHOICE_TAG,
  hasChildren,
  isComponentName,
  isJsxElement,
  isQuizPartName,
} from "./nodes";
import type { LessonContext } from "./types";

const EXPRESSION_TYPES = new Set([
  "mdxFlowExpression",
  "mdxTextExpression",
  "mdxjsEsm",
]);

/** Checks `node` and everything under it. */
export function visit(context: LessonContext, node: Node, insideQuiz: boolean) {
  const { m } = context;
  if (EXPRESSION_TYPES.has(node.type)) {
    context.file.fail(
      node.type === "mdxjsEsm" ? m.importExport : m.expression,
      node,
    );
  }

  if (isJsxElement(node) && isComponentName(node.name)) {
    if (node.name === CHOICE_TAG) {
      if (insideQuiz) context.file.fail(m.nestedQuiz, node);
      parseChoiceQuiz(context, node);
      // Question/Option content is ordinary Markdown: still check it for expressions
      node.children.forEach((child) => visit(context, child, true));
      return;
    }
    if (!isQuizPartName(node.name)) {
      context.file.fail(
        fill(m.unknownComponent, { name: node.name, tag: CHOICE_TAG }),
        node,
      );
    }
    if (!insideQuiz) {
      context.file.fail(
        fill(m.partOutside, { name: node.name, tag: CHOICE_TAG }),
        node,
      );
    }
  }

  if (hasChildren(node)) {
    node.children.forEach((child) => visit(context, child, insideQuiz));
  }
}
