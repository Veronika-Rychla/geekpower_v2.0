import { accent, body, CENTRED, HEAD, line } from "./constants";
import { Screen } from "./screen";
import { Torso } from "./torso";
import type { MascotArtProps, MascotScreen } from "./types";
import { WildGlasses } from "./wild-glasses";

type WildRobotProps = Required<
  Pick<MascotArtProps, "staring" | "sweating" | "eyes">
> & { screen: MascotScreen };

/** The over-excited one. */
export function WildRobot({ screen, ...glasses }: WildRobotProps) {
  return (
    <g transform={CENTRED}>
      <Torso>
        <Screen kind={screen} />
      </Torso>
      {/* short-circuiting antenna */}
      <path d="M55 28.5 L51 22 L58 18 L52.5 12.5 L59 8" fill="none" {...line} />
      <circle cx={61} cy={6.5} r={4.2} fill={accent} {...line} />
      <path
        className="mascot-spark"
        d="M66.5 2 L69.5 0 M67.5 7 L71 7.5 M63 0.5 L64 -2.5"
        fill="none"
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
      <WildGlasses {...glasses} />
    </g>
  );
}
