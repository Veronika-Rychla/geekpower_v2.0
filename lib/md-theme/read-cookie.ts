import type { MdColors } from "./constants";

// paintMdTheme and readMdThemeCookie must not reference anything outside
// themselves: mdThemeScript inlines their source into <head>.
/** The saved Markdown colors, or null for the defaults from app/markdown.css. */
export function readMdThemeCookie(name: string): MdColors | null {
  const keys = [
    "h1",
    "h2",
    "h3",
    "h4",
    "link",
    "strong",
    "em",
    "code",
    "quote",
    "marker",
    "highlight",
  ];
  const match = document.cookie.match(
    new RegExp("(?:^|;\s*)" + name + "=([0-9a-fA-F-]+)(?:;|$)"),
  );
  const hexes = match?.[1].toLowerCase().split("-") ?? [];
  if (
    hexes.length !== keys.length ||
    !hexes.every((hex) => /^[0-9a-f]{6}$/.test(hex))
  ) {
    return null;
  }
  const colors: Record<string, string> = {};
  keys.forEach((key, i) => (colors[key] = "#" + hexes[i]));
  return colors as MdColors;
}
