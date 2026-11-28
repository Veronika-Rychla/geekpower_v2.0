import {
  type ThemeColors,
  themeCookie,
  cookieMaxAge,
  themeColors,
} from "./constants";
import { paintTheme } from "./paint";
import { themeVars } from "./theme-vars";
import { readThemeCookie } from "./read-cookie";
import { writeSharedCookie } from "@/lib/shared-cookie";

/** Preview colors without saving them. */
export function applyTheme(colors: ThemeColors) {
  paintTheme(colors, themeVars);
}

/** Drop an unsaved preview: back to the saved theme, or the defaults. */
export function restoreTheme() {
  paintTheme(readThemeCookie(themeCookie), themeVars);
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
  paintTheme(null, themeVars);
}
