import { vividPresets } from "./vivid";
import { softPresets } from "./soft";
import { naturePresets } from "./nature";
import { playfulPresets } from "./playful";

/**
 * Ready-made Markdown colors, all for the dark Iris ground and in the order
 * the picker shows them. None is orange, which marks admin-only UI.
 * "spectrum" is the default in app/markdown.css; the light-ground default
 * there ("daylight") has no preset.
 */
export const mdThemePresets = {
  ...vividPresets,
  ...softPresets,
  ...naturePresets,
  ...playfulPresets,
};

export type MdThemePreset = keyof typeof mdThemePresets;
