import { type ThemeColors, themeColors } from "./constants";

/** The colors currently in effect, whether default or saved. */
export function readThemeColors(): ThemeColors {
  const style = getComputedStyle(document.documentElement);
  // A canvas normalizes any CSS color to the #rrggbb that <input type="color"> needs.
  const ctx = document.createElement("canvas").getContext("2d")!;
  const colors = {} as ThemeColors;
  for (const color of themeColors) {
    ctx.fillStyle = style
      .getPropertyValue(
        color === "neutral" ? "--theme-neutral-500" : `--theme-${color}`,
      )
      .trim();
    colors[color] = ctx.fillStyle;
  }
  return colors;
}
