import { CalmHead, Screen, Torso } from "@/components/mascot/mascot-art";
import { cn } from "@/lib/utils";
import { Blindfold } from "./blindfold";
import { Hands } from "./hands";
import { SquintLids } from "./squint-lids";

import "../mascot.css";
import "./guard-robot.css";

/*
 * The robot guarding a password: blindfolded while it's hidden; once it's
 * revealed he takes the blindfold off and looks around suspiciously.
 * `revealed` stays undefined until the first toggle, so nothing plays on load.
 */
export function GuardRobot({
  revealed,
  className,
}: {
  revealed?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="5 4 114 114"
      aria-hidden="true"
      data-revealed={revealed}
      className={cn(
        "guard-robot mascot mascot-thin mascot-animated pointer-events-none overflow-visible",
        className,
      )}
    >
      <g className="mascot-body">
        <Torso>
          <Screen kind="code" />
        </Torso>
        <CalmHead>
          <SquintLids />
        </CalmHead>
        <Blindfold />
        <Hands />
      </g>
    </svg>
  );
}
