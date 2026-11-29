import type { ComponentProps } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** For the card around a `CardLink`: contains it and highlights while it's hovered. */
export const clickableCardClassName =
  "relative transition-colors has-[a[data-card-link]:hover]:bg-muted/50";

/**
 * A title link stretched over its nearest `relative` ancestor, so the whole card or row opens it
 * without nesting buttons inside a link. Anything else clickable in there needs `relative z-10`.
 */
export function CardLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      data-card-link
      className={cn(
        "after:absolute after:inset-0 after:rounded-[inherit]",
        className,
      )}
      {...props}
    />
  );
}
