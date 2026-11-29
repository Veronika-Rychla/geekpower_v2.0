import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDictionary } from "@/components/i18n-provider";
import { RobotGlasses } from "./robot-glasses";

/**
 * A password field whose button, the robot's glasses, reveals what was typed.
 * The caller holds `revealed`, so it can tell the guard robot (`GuardedBox`).
 */
export function PasswordInput({
  revealed = false,
  onToggle,
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "className"> & {
  revealed?: boolean;
  onToggle: () => void;
}) {
  const t = useDictionary().common;
  const label = revealed ? t.hidePassword : t.showPassword;

  return (
    <div className="relative w-full">
      <Input
        {...props}
        type={revealed ? "text" : "password"}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        // Edge adds its own reveal button, which would double ours.
        className="pr-12 [&::-ms-reveal]:hidden"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="group/eye absolute top-0.5 right-0.5 w-10"
        aria-label={label}
        title={label}
        aria-controls={props.id}
        onClick={onToggle}
      >
        <RobotGlasses open={revealed} />
      </Button>
    </div>
  );
}
