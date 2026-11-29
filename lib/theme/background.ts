import { defaultBackground } from "./constants";

/**
 * The background color a theme cookie picks, else the default. For the server,
 * which can't use readThemeCookie (it reads `document.cookie`).
 */
export function themeBackground(cookie: string | undefined): string {
  const match = cookie?.match(/^([0-9a-f]{6})(?:-[0-9a-f]{6}){5}$/i);
  return match ? `#${match[1].toLowerCase()}` : defaultBackground;
}
