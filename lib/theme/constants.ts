/** `<bg>-<surface>-<text>-<accent>-<neutral>-<section-glow>`, hex without `#`. */
export const themeCookie = "gp-theme";

export const cookieMaxAge = 60 * 60 * 24 * 365;

/** Colors the picker exposes, in cookie order. */
export const themeColors = [
  "bg",
  "surface",
  "text",
  "accent",
  "neutral",
  "section-glow",
] as const;

export type ThemeColor = (typeof themeColors)[number];

export type ThemeColors = Record<ThemeColor, string>;
