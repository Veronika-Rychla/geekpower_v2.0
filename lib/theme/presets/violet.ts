import type { ThemeColors } from "../constants";

/** Muted violets and blues. */
export const violetPresets = {
  // The default before Iris.
  nocturne: {
    bg: "#161826",
    surface: "#232532",
    text: "#e9e9ed",
    accent: "#9184d9",
    neutral: "#9397ab",
    "section-glow": "#353b80",
  },
  amethyst: {
    bg: "#17121f",
    surface: "#221a2e",
    text: "#ece6f5",
    accent: "#a87ee8",
    neutral: "#9a90ab",
    "section-glow": "#3d2466",
  },
  violet: {
    bg: "#130f1c",
    surface: "#1e1830",
    text: "#ebe7f7",
    accent: "#8b5cf6",
    neutral: "#918ba8",
    "section-glow": "#35227a",
  },
  royal: {
    bg: "#120a24",
    surface: "#1d1238",
    text: "#efe6ff",
    accent: "#a46bff",
    neutral: "#958aae",
    "section-glow": "#4a1d9e",
  },
  indigo: {
    bg: "#0e0b1a",
    surface: "#181330",
    text: "#e8e4ff",
    accent: "#7c5cff",
    neutral: "#8e89b0",
    "section-glow": "#2e1f80",
  },
  iris: {
    bg: "#10121f",
    surface: "#1a1d30",
    text: "#e6e8f7",
    accent: "#8e88f0",
    neutral: "#8f93ad",
    "section-glow": "#2b2f80",
  },
  wisteria: {
    bg: "#15141c",
    surface: "#201f2a",
    text: "#eae9f2",
    accent: "#a99be6",
    neutral: "#9a98ab",
    "section-glow": "#3a3466",
  },
  neon: {
    bg: "#0b0710",
    surface: "#150e1e",
    text: "#f3eaff",
    accent: "#bf5af2",
    neutral: "#9a8cab",
    "section-glow": "#4d1477",
  },
} satisfies Record<string, ThemeColors>;
