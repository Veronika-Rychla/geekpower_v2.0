import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";

/** The email label and field, with its error under it. */
export function EmailField({
  error,
  ...props
}: Omit<ComponentProps<typeof Input>, "id" | "type"> & { error?: string }) {
  const { common } = useDictionary();

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="email">{common.email}</Label>
      <Input
        id="email"
        type="email"
        placeholder={common.emailPlaceholder}
        aria-invalid={!!error}
        {...props}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
