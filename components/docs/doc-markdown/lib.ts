import type { Element, ElementContent } from "hast";

/** All the text inside a node, e.g. a heading's words without their markup. */
function textOf(node: ElementContent): string {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(textOf).join("");
  return "";
}

/**
 * A heading's anchor, the way GitHub makes them, so `bookings.md#who-sees-it` works both
 * on GitHub and here: lowercase, punctuation dropped, spaces become hyphens.
 */
export function headingId(node: Element | undefined): string | undefined {
  if (!node) return undefined;
  return node.children
    .map(textOf)
    .join("")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

/** The source of a ```mermaid block, or null for any other <pre>. */
export function mermaidSource(node: Element | undefined): string | null {
  const code = node?.children[0];
  if (code?.type !== "element" || code.tagName !== "code") return null;
  const className = code.properties.className;
  if (!Array.isArray(className) || !className.includes("language-mermaid")) {
    return null;
  }
  return code.children.map(textOf).join("");
}
