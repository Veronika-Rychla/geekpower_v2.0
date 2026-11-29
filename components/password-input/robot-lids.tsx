import { cn } from "@/lib/utils";
import { outline } from "./constants";

/* Upper and lower lid of each lens, meeting in a closed-eye curve. */
const UPPER =
  "M17 53 A15 15 0 0 1 47 53 Q32 62 17 53 Z M55 53 A15 15 0 0 1 85 53 Q70 62 55 53 Z";
const LOWER =
  "M17 53 Q32 62 47 53 A15 15 0 0 1 17 53 Z M55 53 Q70 62 85 53 A15 15 0 0 1 55 53 Z";

/** The eyelids: they draw apart on hover, keyboard focus and while `open`. */
export function RobotLids({ open }: { open: boolean }) {
  const lid = cn(
    "transform-fill motion-safe:transition-[scale] motion-safe:duration-200",
    "group-hover/eye:scale-y-0 group-focus-visible/eye:scale-y-0",
    open && "scale-y-0",
  );

  return (
    <g fill="var(--mascot-600)">
      <path className={cn(lid, "origin-top")} d={UPPER} {...outline} />
      <path className={cn(lid, "origin-bottom")} d={LOWER} {...outline} />
    </g>
  );
}
