/*
 * The language switch, the same choice as on the public website: the pick goes
 * into the shared `lang` cookie (so it applies on both sites) and, when signed
 * in, into users.locale. The page then re-renders in the new language.
 */

export { LanguageSubmenu } from "./language-submenu";
export { LanguageButton } from "./language-button";
