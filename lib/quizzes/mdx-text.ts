/**
 * Text placed between JSX tags is MDX: `{`, `}` and `<` would start an
 * expression or a tag, so they're escaped. Newlines would end the element.
 */
export function escapeMdxText(text: string): string {
  return text
    .replace(/\s*\n\s*/g, " ")
    .trim()
    .replace(/[{}<]/g, "\\$&");
}

export function unescapeMdxText(text: string): string {
  return text.trim().replace(/\\([{}<])/g, "$1");
}

/** Option ids are letters in order: a, b, c… */
export function optionId(index: number): string {
  return String.fromCharCode("a".charCodeAt(0) + index);
}
