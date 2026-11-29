import { GuardRobot } from "@/components/mascot/guard-robot";
import { cn } from "@/lib/utils";

/*
 * A form box with the password guard waiting behind it. While `revealed`, he
 * steps out beside the box (above it on phones, which have no room at the side),
 * then takes the blindfold off. Hiding runs backwards: blindfold on, then back
 * behind. Pass undefined until a password has been shown, so nothing plays on
 * load. The box must be opaque to hide him.
 */
export function GuardedBox({
  revealed,
  children,
}: {
  revealed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="relative w-full max-w-sm">
      <GuardRobot
        revealed={revealed}
        className={cn(
          "absolute top-2 right-2 size-20 sm:top-1/2 sm:-mt-14 sm:size-28",
          "motion-safe:transition-[translate] motion-safe:duration-400",
          revealed
            ? "-translate-y-22 [--guard-delay:0.4s] sm:translate-x-30 sm:translate-y-0"
            : "motion-safe:delay-600",
        )}
      />
      {/* positioned, so it paints over him */}
      <div className="relative">{children}</div>
    </div>
  );
}
