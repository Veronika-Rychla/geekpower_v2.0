import { useLayoutEffect, useRef, useState } from "react";

import { fitCount } from "./lib";

/** The gap between chips, in pixels (`gap-[5px]`). */
export const CHIP_GAP = 5;

/**
 * How many chips fit on the line, kept up to date as it resizes. The chips are
 * measured in a hidden copy (`measureRef`): each chip, then a sample "+N" chip.
 */
export function useVisibleCount(chipsKey: string, count: number) {
  const lineRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(count);

  useLayoutEffect(() => {
    const line = lineRef.current;
    const measure = measureRef.current;
    if (!line || !measure) return;
    const update = () => {
      const widths = [...measure.children].map(
        (chip) => (chip as HTMLElement).offsetWidth,
      );
      const moreWidth = widths.pop() ?? 0;
      setVisible(fitCount(widths, moreWidth, line.clientWidth, CHIP_GAP));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(line);
    return () => observer.disconnect();
  }, [chipsKey]);

  return { lineRef, measureRef, visible: Math.min(visible, count) };
}
