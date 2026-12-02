// Visitor-picked color theme, shared with the public website
// (geekpower_website/lib/theme.ts). Both sites store the six picked colors in
// the same cookie on the parent domain, so a theme picked on geekpower.cz also
// applies on app.geekpower.cz and the other way round. Keep the cookie name,
// its format, the color list and the presets in sync with the website.
//
// The cookie itself is written by lib/shared-cookie.ts. Preset and color
// names are translated in messages/*.json (`theme`).
//
// In production the picker is hidden and the cookie is ignored (see
// themePickerEnabled), on both sites.
//
// The defaults live in app/globals.css as `--theme-*` variables. A saved theme
// overrides them inline on <html>, and the shadcn tokens are derived from them.

export {
  themeCookie,
  themeColors,
  themePickerEnabled,
  defaultBackground,
  type ThemeColor,
  type ThemeColors,
} from "./constants";
export { themeBackground } from "./background";
export { themePresets, type ThemePreset } from "./presets";
export { themeVars } from "./theme-vars";
export { readThemeCookie } from "./read-cookie";
export { paintTheme } from "./paint";
export { themeScript } from "./script";
export { readThemeColors } from "./current";
export { applyTheme, restoreTheme, saveTheme, resetTheme } from "./save";
