"use client";

import { useEffect, useId, useState } from "react";

import { cn } from "@/lib/utils";
import { useDragToPan } from "./use-drag-to-pan";

interface MermaidDiagramProps {
  chart: string;
  /** For the button that switches between fitting the page and full size. */
  zoomLabel: string;
}

/** The width Mermaid drew the diagram at, from its viewBox. */
function naturalWidth(svg: string): number | undefined {
  const match = /viewBox="[\d.-]+ [\d.-]+ ([\d.]+)/.exec(svg);
  return match ? Number(match[1]) : undefined;
}

/**
 * Renders a ```mermaid block in the browser. Mermaid is loaded only when a page has a
 * diagram. If the diagram doesn't parse, its source is shown instead. A click switches
 * between fitting the page and full size (scrolling sideways when it's wider).
 */
export function MermaidDiagram({ chart, zoomLabel }: MermaidDiagramProps) {
  // Mermaid uses the id in CSS selectors, so keep it to safe characters
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [result, setResult] = useState<{ svg: string } | { failed: true }>();
  const [zoomed, setZoomed] = useState(false);
  const pan = useDragToPan(zoomed);

  useEffect(() => {
    let cancelled = false;
    import("mermaid")
      .then(async ({ default: mermaid }) => {
        const dark = document.documentElement.classList.contains("dark");
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: dark ? "dark" : "default",
          // Measure labels in the page's font, or they get cut off
          fontFamily: getComputedStyle(document.body).fontFamily,
          // SVG text instead of HTML: measured the same way it's drawn
          htmlLabels: false,
          // Wrap long labels later than the default, which breaks most of them
          flowchart: { wrappingWidth: 280 },
        });
        const { svg } = await mermaid.render(id, chart);
        if (!cancelled) setResult({ svg });
      })
      .catch(() => {
        if (!cancelled) setResult({ failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [chart, id]);

  if (!result) {
    return <div className="my-6 h-40 animate-pulse rounded-lg bg-muted" />;
  }
  if ("failed" in result) {
    return <pre>{chart}</pre>;
  }
  const width = zoomed ? naturalWidth(result.svg) : undefined;
  return (
    <div
      className={cn("not-prose my-6 overflow-x-auto", zoomed && "select-none")}
      {...pan}
    >
      <button
        type="button"
        aria-label={zoomLabel}
        aria-pressed={zoomed}
        onClick={() => setZoomed((z) => !z)}
        className={cn(
          "mx-auto block",
          zoomed
            ? "cursor-grab active:cursor-grabbing"
            : "w-full cursor-zoom-in",
        )}
        style={width ? { width } : undefined}
      >
        <div
          className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
          // Mermaid's own output, sanitized by it (securityLevel "strict")
          dangerouslySetInnerHTML={{ __html: result.svg }}
        />
      </button>
    </div>
  );
}
