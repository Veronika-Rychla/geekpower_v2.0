"use client";

import { useState } from "react";
import Link from "next/link";

import type { SectionMeta } from "@/lib/types";
import { MobileSections } from "./mobile-sections";
import { SectionLinks } from "./section-links";

export interface SectionSidebarProps {
  /** The way back: the lesson's course, or the Extra list. */
  back: { href: string; label: string };
  /** The lesson's or Extra's own path; each section is under it. */
  basePath: string;
  title: string;
  sections: SectionMeta[];
  showProgress: boolean;
}

export function SectionSidebar({
  back,
  basePath,
  title,
  sections,
  showProgress,
}: SectionSidebarProps) {
  const [open, setOpen] = useState(false);

  const header = (
    <>
      <Link
        href={back.href}
        className="mb-4 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        {back.label}
      </Link>
      <h2 className="mb-2 px-2 text-sm font-semibold">{title}</h2>
    </>
  );

  const sectionLinks = (
    <SectionLinks
      basePath={basePath}
      sections={sections}
      showProgress={showProgress}
      onNavigate={() => setOpen(false)}
    />
  );

  return (
    <div className="border-b border-border md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <MobileSections
        back={back}
        basePath={basePath}
        title={title}
        sections={sections}
        open={open}
        onToggle={() => setOpen((v) => !v)}
      >
        {sectionLinks}
      </MobileSections>

      <nav className="hidden flex-col gap-1 p-4 md:flex">
        {header}
        {sectionLinks}
      </nav>
    </div>
  );
}
