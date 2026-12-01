/** The page that shows a doc: the overview is /docs itself. */
export function docHref(slug: string): string {
  return slug === "index" ? "/docs" : `/docs/${slug}`;
}

/**
 * Turns a link between docs (`bookings.md`, `bookings.md#who-sees-it`) into the page's URL.
 * Returns null for anything else (web addresses, anchors), which stays as written.
 */
export function resolveDocLink(href: string): string | null {
  const match = /^(?:\.\/)?([a-z0-9-]+)\.md(#.*)?$/.exec(href);
  if (!match) return null;
  return docHref(match[1]) + (match[2] ?? "");
}
