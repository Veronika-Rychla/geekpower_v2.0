// Colors of rendered Markdown (lessons, Extras, blog): headings, links, bold…
// The defaults live in app/markdown.css as `--md-*` variables. A pick from the
// picker in the Markdown editor is saved per browser and overrides them inline
// on <html>. Unlike the site theme (lib/theme/), it works in production too.

export {
  mdThemeCookie,
  mdColors,
  type MdColor,
  type MdColors,
} from "./constants";
export { mdThemePresets, type MdThemePreset } from "./presets";
export { readMdThemeCookie } from "./read-cookie";
export { paintMdTheme } from "./paint";
export { mdThemeScript } from "./script";
export { readMdThemeColors } from "./current";
export {
  applyMdTheme,
  restoreMdTheme,
  saveMdTheme,
  resetMdTheme,
} from "./save";
