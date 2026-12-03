import { type MdColors, mdColors, mdThemeCookie } from "./constants";
import { paintMdTheme } from "./paint";
import { readMdThemeCookie } from "./read-cookie";
import { writeSharedCookie } from "@/lib/shared-cookie";

/** Preview colors without saving them. */
export function applyMdTheme(colors: MdColors) {
  paintMdTheme(colors);
}

/** Drop an unsaved preview: back to the saved colors, or the defaults. */
export function restoreMdTheme() {
  paintMdTheme(readMdThemeCookie(mdThemeCookie));
}

export function saveMdTheme(colors: MdColors) {
  paintMdTheme(colors);
  writeSharedCookie(
    mdThemeCookie,
    mdColors.map((color) => colors[color].slice(1)).join("-"),
  );
}

/** Back to the defaults from app/markdown.css. */
export function resetMdTheme() {
  writeSharedCookie(mdThemeCookie, null);
  paintMdTheme(null);
}
