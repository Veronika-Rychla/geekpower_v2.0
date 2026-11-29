import type { ReactNode } from "react";

import {
  accent,
  body,
  HEAD,
  LEFT_LENS,
  lens,
  line,
  RIGHT_LENS,
} from "./constants";

/** Antenna, head and glasses of the calm robot. Children are drawn on top. */
export function CalmHead({ children }: { children?: ReactNode }) {
  return (
    <g className="mascot-head">
      {/* antenna */}
      <path d="M55 28.5 C55 17 60 10.5 69.5 10.5" fill="none" {...line} />
      <circle
        className="mascot-light"
        cx={73.8}
        cy={12.2}
        r={4.2}
        fill={accent}
        {...line}
      />
      <rect
        x={46}
        y={28.5}
        width={16}
        height={4.5}
        rx={1.2}
        fill={body}
        {...line}
      />
      <path d={HEAD} fill={body} {...line} />
      {/* glasses */}
      <circle
        cx={LEFT_LENS.cx}
        cy={LEFT_LENS.cy}
        r={15}
        fill={lens}
        {...line}
      />
      <circle
        cx={RIGHT_LENS.cx}
        cy={RIGHT_LENS.cy}
        r={15}
        fill={lens}
        {...line}
      />
      <path d="M47 52.5 Q51 50.5 55 52.5" fill="none" {...line} />
      {/* slightly cross-eyed, like the original drawing */}
      <g className="mascot-pupils">
        <g className="mascot-eye">
          <ellipse cx={36.7} cy={52} rx={3} ry={4} fill="var(--mascot-text)" />
        </g>
        <g className="mascot-eye">
          <ellipse cx={63.3} cy={52} rx={3} ry={4} fill="var(--mascot-text)" />
        </g>
      </g>
      {children}
    </g>
  );
}
