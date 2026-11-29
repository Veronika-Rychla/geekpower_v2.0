import {
  useId,
  useOptimistic,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

/**
 * A drag-and-drop list of `items`: shows the new order right away while `save`
 * stores it, and falls back to the server's order if saving fails.
 */
export function SortableList<T extends { guid: string }>({
  items,
  saveError,
  save,
  className,
  children,
}: {
  items: T[];
  /** Shown when saving the new order fails. */
  saveError: string;
  save: (guids: string[]) => Promise<{ error: string } | { success: true }>;
  className?: string;
  children: (item: T) => ReactNode;
}) {
  const dndId = useId();
  const [optimisticItems, setOptimisticItems] = useOptimistic(items);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = optimisticItems.findIndex((item) => item.guid === active.id);
    const to = optimisticItems.findIndex((item) => item.guid === over.id);
    const reordered = arrayMove(optimisticItems, from, to);

    setError(null);
    startTransition(async () => {
      setOptimisticItems(reordered);
      try {
        const result = await save(reordered.map((item) => item.guid));
        if ("error" in result) setError(result.error);
      } catch {
        setError(saveError);
      }
    });
  }

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={optimisticItems.map((item) => item.guid)}
        strategy={verticalListSortingStrategy}
      >
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <ul className={className}>{optimisticItems.map(children)}</ul>
      </SortableContext>
    </DndContext>
  );
}
