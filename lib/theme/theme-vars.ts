import type { ThemeColors } from "./constants";

// paintTheme, readThemeCookie and themeVars must not reference anything
// outside themselves: themeScript inlines their source into <head>.
/** Every CSS variable a set of picked colors overrides, ramps included. */
export function themeVars(colors: ThemeColors): Record<string, string> {
  const channels = (hex: string) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (hex: string, amount: number, toward: number) =>
    "#" +
    channels(hex)
      .map((c) =>
        Math.round(toward + (c - toward) * amount)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  const [r, g, b] = channels(colors.bg);
  // 100–300 read as "text on the ground" and 700–900 as "tinted fills", so on
  // a light ground the ramps run the other way.
  const flip = 0.299 * r + 0.587 * g + 0.114 * b > 140;
  // Mix ratios of the base color, matched to the default ramps:
  // 100–400 mix with white, 600–900 with black.
  const steps = [
    [100, 0.08, 255],
    [200, 0.24, 255],
    [300, 0.43, 255],
    [400, 0.7, 255],
    [600, 0.8, 0],
    [700, 0.62, 0],
    [800, 0.44, 0],
    [900, 0.29, 0],
  ];
  const vars: Record<string, string> = {
    "--theme-bg": colors.bg,
    "--theme-surface": colors.surface,
    "--theme-text": colors.text,
    "--theme-section-glow": colors["section-glow"],
  };
  for (const ramp of ["accent", "neutral"] as const) {
    const hex = colors[ramp];
    vars[`--theme-${ramp}`] = hex;
    vars[`--theme-${ramp}-500`] = hex;
    for (const [n, amount, toward] of steps) {
      vars[`--theme-${ramp}-${flip ? 1000 - n : n}`] = mix(hex, amount, toward);
    }
  }
  return vars;
}
