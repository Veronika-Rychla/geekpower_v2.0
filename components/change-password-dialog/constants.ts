import type { NewPasswordValues } from "@/components/password-input";

/** The dialog's visible box. The popup itself is bare, so the guard robot can hide behind this. */
export const panelClassName =
  "grid gap-6 rounded-xl bg-popover p-6 ring-1 ring-foreground/10";

export interface ChangePasswordValues extends NewPasswordValues {
  currentPassword: string;
}
