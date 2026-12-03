/** `<h1>-<h2>-…-<highlight>` (mdColors order), hex without `#`. App only, not shared with the website. */
export const mdThemeCookie = "gp-md-theme";

/** What rendered Markdown colors separately, in cookie order. Each is a `--md-<name>` variable in app/markdown.css. */
export const mdColors = [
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
] as const;

export type MdColor = (typeof mdColors)[number];

export type MdColors = Record<MdColor, string>;
