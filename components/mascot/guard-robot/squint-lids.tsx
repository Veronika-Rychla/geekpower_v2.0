import { line } from "../mascot-art/constants";

// Lighter than the lens, so the lids still read at the field's small size.
const lid = "var(--mascot-600)";

/** Half-closed lids over both lenses: the suspicious look. */
export function SquintLids() {
  return (
    <g className="guard-lids">
      {/* upper, slanting towards the nose */}
      <path
        d="M18 47.6 A15 15 0 0 1 46.8 50.4 Z M55.2 50.4 A15 15 0 0 1 84 47.6 Z"
        fill={lid}
        {...line}
      />
      {/* lower */}
      <path
        d="M18.7 60 A15 15 0 0 0 45.3 60 Z M56.7 60 A15 15 0 0 0 83.3 60 Z"
        fill={lid}
        {...line}
      />
    </g>
  );
}
