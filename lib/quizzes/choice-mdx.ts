import type { ChoiceQuizDefinition } from "./definitions";
import { escapeMdxText, unescapeMdxText } from "./mdx-text";

export function choiceQuizToMdx(quiz: ChoiceQuizDefinition): string {
  const lines = [
    `<Quiz id="${quiz.id}" correct="${quiz.correctId}">`,
    `  <Question>${escapeMdxText(quiz.question)}</Question>`,
    ...quiz.options.map(
      (option) =>
        `  <Option id="${option.id}">${escapeMdxText(option.text)}</Option>`,
    ),
    `</Quiz>`,
  ];
  return lines.join("\n");
}

/** Reads back a quiz block the builder wrote (or one edited by hand in the same shape). */
export function choiceQuizFromMdx(block: string): ChoiceQuizDefinition | null {
  const open = block.match(/^<Quiz\b([^>]*)>/);
  if (!open) return null;
  const id = open[1].match(/\bid="([^"]*)"/)?.[1];
  const correctId = open[1].match(/\bcorrect="([^"]*)"/)?.[1] ?? "";
  if (!id) return null;

  const question = block.match(/<Question>([\s\S]*?)<\/Question>/)?.[1] ?? "";
  const options = [
    ...block.matchAll(/<Option\s+id="([^"]*)"\s*>([\s\S]*?)<\/Option>/g),
  ].map((match) => ({
    id: match[1],
    text: unescapeMdxText(match[2]),
  }));

  return {
    kind: "choice",
    id,
    question: unescapeMdxText(question),
    options,
    correctId,
  };
}
