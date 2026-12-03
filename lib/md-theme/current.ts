import { type MdColors, mdColors } from "./constants";

/** The Markdown colors currently in effect, whether default or saved. */
export function readMdThemeColors(): MdColors {
  const style = getComputedStyle(document.documentElement);
  // A canvas normalizes any CSS color to the #rrggbb that <input type="color"> needs.
  const ctx = document.createElement("canvas").getContext("2d")!;
  const colors = {} as MdColors;
  for (const color of mdColors) {
    ctx.fillStyle = style.getPropertyValue(`--md-${color}`).trim();
    colors[color] = ctx.fillStyle;
  }
  return colors;
}
