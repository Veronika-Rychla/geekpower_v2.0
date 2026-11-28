import { LEFT_LENS, line, RIGHT_LENS, stroke } from "./constants";
import type { MascotArtProps } from "./types";

type WildGlassesProps = Required<
  Pick<MascotArtProps, "staring" | "sweating" | "eyes">
>;

/** Googly glasses, mismatched, with the optional sweat drop. */
export function WildGlasses({ staring, sweating, eyes }: WildGlassesProps) {
  return (
    <>
      <circle
        cx={LEFT_LENS.cx}
        cy={LEFT_LENS.cy}
        r={staring ? 17 : 15}
        fill="white"
        {...line}
      />
      <circle
        cx={LEFT_LENS.cx + eyes.left.x * 2}
        cy={LEFT_LENS.cy + eyes.left.y * 2}
        r={staring ? 2 : 4.5}
        fill="black"
      />
      <circle
        cx={RIGHT_LENS.cx}
        cy={RIGHT_LENS.cy}
        r={staring ? 16 : 13}
        fill="white"
        {...line}
      />
      <circle
        cx={RIGHT_LENS.cx + eyes.right.x * 2}
        cy={RIGHT_LENS.cy + eyes.right.y * 2}
        r={staring ? 1.6 : 3}
        fill="black"
      />
      <path d="M47 52.5 Q51 50.5 55 52.5" fill="none" {...line} />
      {sweating && (
        <path
          className="mascot-sweat"
          d="M16 30 C13 35 13 38 16 38 C19 38 19 35 16 30 Z"
          fill={stroke}
        />
      )}
    </>
  );
}
