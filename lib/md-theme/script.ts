import { mdThemeCookie } from "./constants";
import { paintMdTheme } from "./paint";
import { readMdThemeCookie } from "./read-cookie";

/** The saved Markdown colors as an inline <head> script, so they apply before first paint. */
export const mdThemeScript = `try{(${paintMdTheme})((${readMdThemeCookie})(${JSON.stringify(mdThemeCookie)}))}catch(e){}`;
