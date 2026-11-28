export const stroke = "var(--mascot-300)";
export const body = "var(--mascot-900)";
export const accent = "var(--mascot-500)";
export const lens = "var(--mascot-800)";

/* Shared geometry (120×120 viewBox). The robot itself spans x 17–88. */
export const HEAD =
  "M31 33 H79 Q88 33 88 42 V63 Q88 72 79 72 H31 Q22 72 22 63 V42 Q22 33 31 33 Z";
export const TORSO =
  "M31.4 77.4 C45 76.6 65 76 75.8 77.9 C78.9 83.6 56.9 111.6 49.5 111.5 C42 111.4 34.3 83.1 31.4 77.4 Z";
export const LEFT_LENS = { cx: 32, cy: 53 };
export const RIGHT_LENS = { cx: 70, cy: 53 };
/** Shift that centres the robot when it is drawn without the planet. */
export const CENTRED = "translate(7.5 1)";

export const line = {
  stroke,
  strokeWidth: 1.6,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};
