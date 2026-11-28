import type { Node } from "unist";
import type { VFile } from "vfile";

import type { QuizDefinition } from "@/lib/quizzes";
import en from "@/messages/en.json";
import type { LessonMdxMessages } from "./types";
import { visit } from "./visit";

export interface RemarkLessonComponentsOptions {
  /** Receives every quiz in the lesson, in document order. */
  onQuizzes?: (quizzes: QuizDefinition[]) => void;
  /** The language errors are reported in; English by default. */
  messages?: LessonMdxMessages;
}

/**
 * Validates lesson MDX and collects its quizzes. Lessons are written in the
 * browser and compiled with JavaScript blocked, so this rejects (with a
 * position, for the editor's error message) anything that would otherwise be
 * dropped silently or crash at render time: `{expressions}`, imports, unknown
 * components and malformed quizzes.
 */
export function remarkLessonComponents(
  options: RemarkLessonComponentsOptions = {},
) {
  const m = options.messages ?? en.mdx;
  return (tree: Node, file: VFile) => {
    const quizzes: QuizDefinition[] = [];
    const source = String(file.value);
    visit(
      { file, source, m, quizzes, quizIds: new Set<string>() },
      tree,
      false,
    );
    options.onQuizzes?.(quizzes);
  };
}
