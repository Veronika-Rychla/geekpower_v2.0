import {
  LEFT_LENS,
  lens,
  RIGHT_LENS,
} from "@/components/mascot/mascot-art/constants";
import { outline } from "./constants";
import { RobotLids } from "./robot-lids";

import "@/components/mascot/mascot.css";

/**
 * The mascot's own glasses, as the reveal button's icon. His eyes are shut until
 * the button (`group/eye`) is hovered or focused, and stay open while `open`.
 */
export function RobotGlasses({ open = false }: { open?: boolean }) {
  return (
    <svg
      viewBox="12 35 78 36"
      aria-hidden="true"
      className="mascot mascot-animated size-8 overflow-visible"
    >
      {[LEFT_LENS, RIGHT_LENS].map(({ cx, cy }) => (
        <circle key={cx} cx={cx} cy={cy} r={15} fill={lens} {...outline} />
      ))}
      <path d="M47 52.5 Q51 49.5 55 52.5" fill="none" {...outline} />
      {/* slightly cross-eyed, like the robot */}
      {[36, 66].map((cx) => (
        <ellipse
          key={cx}
          className="mascot-eye"
          cx={cx}
          cy={52}
          rx={4.5}
          ry={6}
          fill="var(--mascot-text)"
        />
      ))}
      <RobotLids open={open} />
    </svg>
  );
}
