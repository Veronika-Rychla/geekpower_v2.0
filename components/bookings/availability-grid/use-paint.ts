import { useEffect, useRef, type PointerEvent } from "react";

/** Mouse painting: holding the button and moving sets several cells at once. */
export function usePaint(setCell: (cell: string, value: boolean) => void) {
  // The value the drag sets, or null when not dragging
  const paint = useRef<boolean | null>(null);
  const handledByPointer = useRef(false);
  useEffect(() => {
    const stop = () => (paint.current = null);
    window.addEventListener("pointerup", stop);
    return () => window.removeEventListener("pointerup", stop);
  }, []);

  return {
    down(e: PointerEvent, cell: string, isOpen: boolean) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      handledByPointer.current = true;
      paint.current = !isOpen;
      setCell(cell, !isOpen);
    },
    enter(cell: string) {
      if (paint.current !== null) setCell(cell, paint.current);
    },
    /** Touch and keyboard: a mouse click was already handled on pointer down. */
    click(cell: string, isOpen: boolean) {
      if (handledByPointer.current) {
        handledByPointer.current = false;
        return;
      }
      setCell(cell, !isOpen);
    },
  };
}

export type Painter = ReturnType<typeof usePaint>;
