import { violetPresets } from "./violet";
import { plumPresets } from "./plum";
import { contrastPresets } from "./contrast";
import { lightPresets } from "./light";

/** Ready-made color sets (same as the website's), in the order the picker shows them. */
export const themePresets = {
  ...violetPresets,
  ...plumPresets,
  ...contrastPresets,
  ...lightPresets,
};
export type ThemePreset = keyof typeof themePresets;
