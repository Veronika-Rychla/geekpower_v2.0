import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Element } from "hast";

import { remarkCallouts } from "@/lib/mdx/remark-callouts";
import { resolveDocLink } from "@/lib/docs/href";
import { MermaidDiagram } from "./mermaid-diagram";

/*
 * Renders a doc from docs/. Kept apart from the blog renderer, which the public
 * website copies: this one links docs to each other and draws Mermaid diagrams.
 */

const remarkPlugins = [remarkGfm, remarkCallouts];

/** The source of a ```mermaid block, or null for any other <pre>. */
function mermaidSource(node: Element | undefined): string | null {
  const code = node?.children[0];
  if (code?.type !== "element" || code.tagName !== "code") return null;
  const className = code.properties.className;
  if (!Array.isArray(className) || !className.includes("language-mermaid")) {
    return null;
  }
  return code.children
    .map((child) => (child.type === "text" ? child.value : ""))
    .join("");
}

function createComponents(zoomLabel: string): Components {
  return {
    a({ node, href, ...props }) {
      void node;
      const docLink = href ? resolveDocLink(href) : null;
      if (docLink) {
        return <Link href={docLink} {...props} />;
      }
      const isExternal = !!href && /^https?:\/\//.test(href);
      return (
        <a
          href={href}
          {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
          {...props}
        />
      );
    },
    pre({ node, ...props }) {
      const chart = mermaidSource(node);
      if (chart !== null) {
        return <MermaidDiagram chart={chart} zoomLabel={zoomLabel} />;
      }
      return <pre {...props} />;
    },
  };
}

interface DocMarkdownProps {
  content: string;
  /** For the diagrams' full-size switch. */
  zoomLabel: string;
}

export function DocMarkdown({ content, zoomLabel }: DocMarkdownProps) {
  return (
    <Markdown
      remarkPlugins={remarkPlugins}
      components={createComponents(zoomLabel)}
    >
      {content}
    </Markdown>
  );
}
