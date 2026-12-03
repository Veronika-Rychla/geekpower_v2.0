import type { MdColors } from "../constants";

/** Strong contrasts between elements. For a dark ground. */
export const playfulPresets = {
  candy: {
    h1: "#ff8fab",
    h2: "#8bd3ff",
    h3: "#b9fbc0",
    h4: "#d0aaff",
    link: "#7ae7ff",
    strong: "#ffe066",
    em: "#ffc8dd",
    code: "#caffbf",
    quote: "#bdb2ff",
    marker: "#ff8fab",
    highlight: "#ff8fab",
  },
  terminal: {
    h1: "#7cffb2",
    h2: "#5ff0d0",
    h3: "#b6ff8a",
    h4: "#8fe3ff",
    link: "#6cf6ff",
    strong: "#f6ff8a",
    em: "#c8ffd8",
    code: "#7cffb2",
    quote: "#9ec9b3",
    marker: "#4ade80",
    highlight: "#4ade80",
  },
  golden: {
    h1: "#fde68a",
    h2: "#f9a8d4",
    h3: "#c4b5fd",
    h4: "#fbcfe8",
    link: "#fcd34d",
    strong: "#fff7cc",
    em: "#fde2f3",
    code: "#d9f99d",
    quote: "#c8bfa8",
    marker: "#facc15",
    highlight: "#facc15",
  },
} satisfies Record<string, MdColors>;
