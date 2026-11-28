import type { ThemeColors } from "./constants";

/** The saved colors, or null for the defaults. */
export function readThemeCookie(name: string): ThemeColors | null {
  const match = document.cookie.match(
    new RegExp(
      "(?:^|;\\s*)" + name + "=([0-9a-fA-F]{6}(?:-[0-9a-fA-F]{6}){5})(?:;|$)",
    ),
  );
  if (!match) return null;
  const [bg, surface, text, accent, neutral, glow] = match[1]
    .toLowerCase()
    .split("-")
    .map((hex) => "#" + hex);
  return { bg, surface, text, accent, neutral, "section-glow": glow };
}
