import Link from "next/link";

import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { PasswordInput } from "@/components/password-input";

/** The password label, the "Forgot password?" link, the field and its error. */
export function PasswordField({
  error,
  ...props
}: Omit<React.ComponentProps<typeof PasswordInput>, "id"> & {
  error?: string;
}) {
  const t = useDictionary().login;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor="password">{t.password}</Label>
        <Link
          href="/forgot-password"
          className="text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {t.forgotPassword}
        </Link>
      </div>
      <PasswordInput
        id="password"
        placeholder="••••••••"
        aria-invalid={!!error}
        {...props}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
