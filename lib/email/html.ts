import "server-only";

export function escapeHtml(value: string): string {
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
