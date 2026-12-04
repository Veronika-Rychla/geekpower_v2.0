import { useId, type ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface AutomaticPartProps {
  /** Says what the box is. */
  label: string;
  /** The language of the contents. */
  locale: Locale;
  /** Whether the checkbox is ticked: unticked leaves this part out of the email. */
  included: boolean;
  disabled: boolean;
  /** The registered checkbox. */
  checkbox: UseFormRegisterReturn<"includeAutomaticPart">;
  children: ReactNode;
}

/** The dashed box showing what the app adds between the message and the signature. */
export function AutomaticPart({
  label,
  locale,
  included,
  disabled,
  checkbox,
  children,
}: AutomaticPartProps) {
  const id = useId();
  return (
    <div className="flex items-start gap-2">
      <input
        id={id}
        type="checkbox"
        className="mt-3 size-4 shrink-0 accent-primary"
        disabled={disabled}
        {...checkbox}
      />
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-2 rounded-md border border-dashed border-border p-3",
          !included && "opacity-50",
        )}
      >
        <label htmlFor={id} className="text-xs text-muted-foreground">
          {label}
        </label>
        <div lang={locale} className="flex flex-col gap-2">
          {children}
        </div>
      </div>
    </div>
  );
}
