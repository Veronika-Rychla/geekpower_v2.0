import "server-only";

import type { Block, EmailContent } from "./types";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Escapes plain text for HTML and turns web addresses (say, a call link) into links. */
function linkedHtml(value: string): string {
  // The capturing group puts the addresses at the odd indexes; closing punctuation stays outside
  return value
    .split(/(https?:\/\/[^\s<>"]*[^\s<>"'.,;:!?)\]}])/)
    .map((part, i) =>
      i % 2
        ? `<a href="${escapeHtml(part)}">${escapeHtml(part)}</a>`
        : escapeHtml(part),
    )
    .join("");
}

/** Plain text as HTML: a blank line starts a new paragraph, a single newline breaks the line. */
export function textToHtml(value: string): string {
  return value
    .split(/\n{2,}/)
    .map(
      (paragraph) => `<p>${linkedHtml(paragraph).replace(/\n/g, "<br>")}</p>`,
    )
    .join("\n");
}

const blockText = (block: Block) =>
  typeof block === "string"
    ? block
    : block.label
      ? `${block.label}: ${block.url}`
      : block.url;

const blockHtml = (block: Block) =>
  typeof block === "string"
    ? textToHtml(block)
    : `<p><a href="${escapeHtml(block.url)}">${escapeHtml(block.label ?? block.url)}</a></p>`;

/** The HTML and plain-text versions of an email: message, automatic part, signature. */
export function render(content: EmailContent): { html: string; text: string } {
  // Browsers may send textarea newlines as CRLF
  const tidy = (value = "") => value.replace(/\r\n?/g, "\n").trim();
  const blocks: Block[] = [
    tidy(content.message),
    ...(content.automatic ?? []),
    tidy(content.signature),
  ].filter((block) => block !== "");
  return {
    html: blocks.map(blockHtml).join("\n"),
    text: blocks.map(blockText).join("\n\n"),
  };
}
