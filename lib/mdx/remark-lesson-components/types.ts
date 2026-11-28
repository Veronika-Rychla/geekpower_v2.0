import type { VFile } from "vfile";
import type { MdxJsxFlowElement, MdxJsxTextElement } from "mdast-util-mdx-jsx";

import type { QuizDefinition } from "@/lib/quizzes";
import type en from "@/messages/en.json";

export type JsxElement = MdxJsxFlowElement | MdxJsxTextElement;

/** Error messages, from messages/*.json `mdx`. */
export type LessonMdxMessages = typeof en.mdx;

/** What the checks of one compile share. */
export interface LessonContext {
  file: VFile;
  /** The lesson's MDX source. */
  source: string;
  m: LessonMdxMessages;
  /** Filled in document order. */
  quizzes: QuizDefinition[];
  quizIds: Set<string>;
}
