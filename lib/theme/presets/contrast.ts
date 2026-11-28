import type { ThemeColors } from "../constants";

/** White text on near-black. */
export const contrastPresets = {
  midnight: {
    bg: "#0a0812",
    surface: "#141022",
    text: "#ffffff",
    accent: "#8b5cf6",
    neutral: "#9590aa",
    "section-glow": "#2c1a66",
  },
  ultraviolet: {
    bg: "#08050f",
    surface: "#130c20",
    text: "#ffffff",
    accent: "#9d4dff",
    neutral: "#968cad",
    "section-glow": "#3d1580",
  },
  nebula: {
    bg: "#0d0a16",
    surface: "#18122a",
    text: "#ffffff",
    accent: "#b37dff",
    neutral: "#9a91b0",
    "section-glow": "#3b2178",
  },
  obsidian: {
    bg: "#050407",
    surface: "#100d16",
    text: "#ffffff",
    accent: "#7c4dff",
    neutral: "#8f8a9c",
    "section-glow": "#24145c",
  },
  galaxy: {
    bg: "#0c0716",
    surface: "#170e28",
    text: "#ffffff",
    accent: "#a855f7",
    neutral: "#9a8db0",
    "section-glow": "#43177a",
  },
  velvet: {
    bg: "#100812",
    surface: "#1c1020",
    text: "#ffffff",
    accent: "#c04cf0",
    neutral: "#a08ca8",
    "section-glow": "#4a1660",
  },
} satisfies Record<string, ThemeColors>;
