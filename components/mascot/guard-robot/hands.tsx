import { lens, line } from "../mascot-art/constants";

/** Two floating mittens; the right one takes the blindfold off and puts it back. */
export function Hands() {
  return (
    <>
      <circle cx={24} cy={92} r={6} fill={lens} {...line} />
      <circle
        className="guard-hand"
        cx={86}
        cy={92}
        r={6}
        fill={lens}
        {...line}
      />
    </>
  );
}
