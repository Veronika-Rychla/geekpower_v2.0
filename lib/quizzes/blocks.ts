import { type QuizKind, QUIZ_TAGS } from "./definitions";

const QUIZ_BLOCK = /<(\w+)\b[^>]*>[\s\S]*?<\/\1>/g;

/** The quiz block (`<Quiz …>…</Quiz>`) containing `position`, if any. */
export function findQuizBlockAt(
  source: string,
  position: number,
): { kind: QuizKind; start: number; end: number; text: string } | null {
  const kinds = Object.entries(QUIZ_TAGS) as [QuizKind, string][];
  for (const match of source.matchAll(QUIZ_BLOCK)) {
    const kind = kinds.find(([, tag]) => tag === match[1])?.[0];
    const start = match.index;
    const end = start + match[0].length;
    if (kind && start <= position && position <= end) {
      return { kind, start, end, text: match[0] };
    }
  }
  return null;
}

/** A quiz id that isn't used yet in `source`. */
export function newQuizId(source: string): string {
  const used = new Set(
    [...source.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]),
  );
  let id: string;
  do {
    id = `quiz-${Math.random().toString(36).slice(2, 8)}`;
  } while (used.has(id));
  return id;
}
