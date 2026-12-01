import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { remarkCallouts } from "@/lib/mdx/remark-callouts";
import { resolveDocLink } from "@/lib/docs/href";
import { headingId, mermaidSource } from "./lib";
import { MermaidDiagram } from "./mermaid-diagram";

/*
 * Renders a doc from docs/. Kept apart from the blog renderer, which the public
 * website copies: this one links docs to each other, gives headings anchors and
 * draws Mermaid diagrams.
 */

const remarkPlugins = [remarkGfm, remarkCallouts];

function createComponents(zoomLabel: string): Components {
  return {
    h2({ node, ...props }) {
      return <h2 id={headingId(node)} className="scroll-mt-8" {...props} />;
    },
    h3({ node, ...props }) {
      return <h3 id={headingId(node)} className="scroll-mt-8" {...props} />;
    },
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
