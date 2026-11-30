import { Label } from "@/components/ui/label";
import { PasswordInput } from "./password-input";

/** A labelled password field with its validation error. */
export function PasswordField({
  label,
  error,
  ...props
}: React.ComponentProps<typeof PasswordInput> & {
  id: string;
  label: string;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={props.id}>{label}</Label>
      <PasswordInput placeholder="••••••••" aria-invalid={!!error} {...props} />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
