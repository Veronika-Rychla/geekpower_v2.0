/** `<bg>-<surface>-<text>-<accent>-<neutral>-<section-glow>`, hex without `#`. */
export const themeCookie = "gp-theme";

export const cookieMaxAge = 60 * 60 * 24 * 365;

/**
 * The picker is a dev-only tool for trying colors. In production it is hidden
 * and a saved theme is ignored, so everyone sees the defaults from
 * app/globals.css. The cookie itself is left alone: the website shares it.
 */
export const themePickerEnabled = process.env.NODE_ENV !== "production";

/**
 * `--theme-bg` in app/globals.css, for places that can't read CSS variables:
 * the web app manifest and the `theme-color` meta tag.
 */
export const defaultBackground = "#10121f";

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
