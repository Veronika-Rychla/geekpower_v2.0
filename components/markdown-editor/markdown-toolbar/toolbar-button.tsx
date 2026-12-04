"use client";

import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ToolbarButton({
  label,
  icon: Icon,
  iconClassName,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  /** E.g. the YouTube button's red. */
  iconClassName?: string;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon className={iconClassName} />
    </Button>
  );
}
