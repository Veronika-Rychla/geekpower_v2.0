import {
  type ThemeColors,
  themeCookie,
  cookieMaxAge,
  themeColors,
  defaultBackground,
} from "./constants";
import { paintTheme } from "./paint";
import { themeVars } from "./theme-vars";
import { readThemeCookie } from "./read-cookie";
import { writeSharedCookie } from "@/lib/shared-cookie";

/** Paints the page, and the installed app's status bar to match its background. */
function paint(colors: ThemeColors | null) {
  paintTheme(colors, themeVars);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", colors?.bg ?? defaultBackground);
}

/** Preview colors without saving them. */
export function applyTheme(colors: ThemeColors) {
  paint(colors);
}

/** Drop an unsaved preview: back to the saved theme, or the defaults. */
export function restoreTheme() {
  paint(readThemeCookie(themeCookie));
}

function writeThemeCookie(value: string | null) {
  writeSharedCookie(themeCookie, value, cookieMaxAge);
}

export function saveTheme(colors: ThemeColors) {
  applyTheme(colors);
  writeThemeCookie(
    themeColors.map((color) => colors[color].slice(1)).join("-"),
  );
}

/** Back to the defaults from globals.css. */
export function resetTheme() {
  writeThemeCookie(null);
  paint(null);
}
