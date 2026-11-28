import type { ThemeColors } from "../constants";

/** Warmer purples. */
export const plumPresets = {
  orchid: {
    bg: "#1b1220",
    surface: "#271a2d",
    text: "#f4e9f7",
    accent: "#d28cf0",
    neutral: "#a896ad",
    "section-glow": "#4a2257",
  },
  dusk: {
    bg: "#1b1420",
    surface: "#271d2e",
    text: "#f3e9f0",
    accent: "#b07fd0",
    neutral: "#a8939f",
    "section-glow": "#5a2a5e",
  },
  plum: {
    bg: "#1a1118",
    surface: "#261924",
    text: "#f2e6ef",
    accent: "#c06bb0",
    neutral: "#a5919f",
    "section-glow": "#4f1f47",
  },
  eggplant: {
    bg: "#1d1220",
    surface: "#2a1a2e",
    text: "#f1e6f2",
    accent: "#9d5bb8",
    neutral: "#a28fa6",
    "section-glow": "#4b1e55",
  },
  mauve: {
    bg: "#1a1619",
    surface: "#262025",
    text: "#efe9ee",
    accent: "#b48aa8",
    neutral: "#a0959d",
    "section-glow": "#4a3346",
  },
} satisfies Record<string, ThemeColors>;
