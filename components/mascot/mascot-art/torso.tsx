import type { ReactNode } from "react";

import { accent, body, line, TORSO } from "./constants";

/** Torso with its chest screen. */
export function Torso({ children }: { children: ReactNode }) {
  return (
    <g className="mascot-torso">
      <path d={TORSO} fill={body} {...line} />
      <rect
        x={41.4}
        y={80.3}
        width={21}
        height={12.5}
        rx={3}
        fill={accent}
        {...line}
      />
      {children}
    </g>
  );
}
