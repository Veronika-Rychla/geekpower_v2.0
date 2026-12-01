"use client";

import { useEffect, useId, useState } from "react";

/**
 * Renders a ```mermaid block in the browser. Mermaid is loaded only when a page has a
 * diagram. If the diagram doesn't parse, its source is shown instead.
 */
export function MermaidDiagram({ chart }: { chart: string }) {
  // Mermaid uses the id in CSS selectors, so keep it to safe characters
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [result, setResult] = useState<{ svg: string } | { failed: true }>();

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
  return (
    <div
      className="not-prose my-6 flex justify-center overflow-x-auto [&_svg]:h-auto [&_svg]:max-w-full"
      // Mermaid's own output, sanitized by it (securityLevel "strict")
      dangerouslySetInnerHTML={{ __html: result.svg }}
    />
  );
}
