import { paintTheme } from "./paint";
import { readThemeCookie } from "./read-cookie";
import { themeCookie } from "./constants";
import { themeVars } from "./theme-vars";

/** The saved theme as an inline <head> script, so it applies before first paint. */
export const themeScript = `try{(${paintTheme})((${readThemeCookie})(${JSON.stringify(themeCookie)}),${themeVars})}catch(e){}`;
