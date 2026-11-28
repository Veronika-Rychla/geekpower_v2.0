import { body, line } from "./constants";
import type { MascotScreen } from "./types";

export function Screen({ kind }: { kind: MascotScreen }) {
  switch (kind) {
    case "loading":
      return (
        <g className="mascot-loading-dots" fill={body}>
          <circle cx={46.4} cy={86.5} r={1.5} />
          <circle cx={51.9} cy={86.5} r={1.5} />
          <circle cx={57.4} cy={86.5} r={1.5} />
        </g>
      );
    case "shouting":
      return (
        <path
          d="M44 86.5 L46.3 83 L48.6 90 L51 82.6 L53.4 90.4 L55.8 83 L58 88.5 L59.8 86.5"
          fill="none"
          {...line}
          stroke={body}
        />
      );
    case "code":
      return (
        <path
          d="M46.5 84 L44.2 86.5 L46.5 89 M53.3 83.6 L50.5 89.4 M57.3 84 L59.6 86.5 L57.3 89"
          fill="none"
          {...line}
          stroke={body}
        />
      );
  }
}
