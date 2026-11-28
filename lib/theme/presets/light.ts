import type { ThemeColors } from "../constants";

/** Light backgrounds. */
export const lightPresets = {
  lavender: {
    bg: "#f3f0f8",
    surface: "#fbfaff",
    text: "#231d30",
    accent: "#6d4cc2",
    neutral: "#6e6880",
    "section-glow": "#ddd2f5",
  },
  lilac: {
    bg: "#f6f2fa",
    surface: "#ffffff",
    text: "#2a2233",
    accent: "#8455c9",
    neutral: "#776f82",
    "section-glow": "#e6d9f7",
  },
  heather: {
    bg: "#efeaf0",
    surface: "#f9f6fa",
    text: "#2b2430",
    accent: "#7a4a8c",
    neutral: "#75697a",
    "section-glow": "#dccbe3",
  },
} satisfies Record<string, ThemeColors>;
