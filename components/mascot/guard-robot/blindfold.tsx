import { line } from "../mascot-art/constants";

const cloth = "var(--mascot-600)";

/** A band over the glasses, knotted on the right, where the hand grabs it. */
export function Blindfold() {
  return (
    <g className="guard-blindfold">
      {/* tails */}
      <path
        d="M89 52 L101 43 L103 50 Z M89 54 L101 63 L95 67 Z"
        fill={cloth}
        {...line}
      />
      <path
        d="M21 44 Q55 40 89 44 L89 62 Q55 66 21 62 Z"
        fill={cloth}
        {...line}
      />
      {/* creases */}
      <path d="M27 50 Q37 53 47 49 M61 57 Q71 53 82 56" fill="none" {...line} />
      <circle cx={89} cy={53} r={4.5} fill={cloth} {...line} />
    </g>
  );
}
