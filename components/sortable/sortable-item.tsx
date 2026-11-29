import type { ReactNode } from "react";
import { GripVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * An item of a `SortableList`, dragged by the handle it renders before `children`.
 * With `disabled` it has no handle and can't be dragged.
 */
export function SortableItem({
  id,
  handleLabel,
  disabled = false,
  className,
  children,
}: {
  id: string;
  handleLabel: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex items-start gap-1",
        isDragging && "relative z-10 opacity-80",
        className,
      )}
    >
      {!disabled && (
        <button
          type="button"
          ref={setActivatorNodeRef}
          aria-label={handleLabel}
          title={handleLabel}
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "shrink-0 cursor-grab touch-none text-muted-foreground active:cursor-grabbing",
          )}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-3.5" />
        </button>
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}
