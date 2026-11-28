import { lens, line } from "./constants";

/** The ringed planet and the hover shadow. */
export function CalmScenery() {
  return (
    <>
      <ellipse
        className="mascot-shadow"
        cx={50}
        cy={117}
        rx={11}
        ry={1.6}
        fill="var(--mascot-600)"
        opacity={0.5}
      />
      <g className="mascot-planet">
        <g transform="rotate(-14 101 24)">
          <path d="M88 24 A13 3 0 0 1 114 24" fill="none" {...line} />
          <circle cx={101} cy={24} r={7} fill={lens} {...line} />
          <path d="M88 24 A13 3 0 0 0 114 24" fill="none" {...line} />
        </g>
      </g>
    </>
  );
}
