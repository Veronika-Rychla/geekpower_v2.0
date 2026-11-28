"use client";

import { useState } from "react";
import Link from "next/link";

import type { SublessonMeta } from "@/lib/lessons";
import { useDictionary } from "@/components/i18n-provider";
import { MobileSections } from "./mobile-sections";
import { SublessonLinks } from "./sublesson-links";

interface LessonSidebarProps {
  lessonSlug: string;
  lessonTitle: string;
  sublessons: SublessonMeta[];
  showProgress: boolean;
}

export function LessonSidebar({
  lessonSlug,
  lessonTitle,
  sublessons,
  showProgress,
}: LessonSidebarProps) {
  const [open, setOpen] = useState(false);
  const t = useDictionary().lessons;

  const header = (
    <>
      <Link
        href="/lessons"
        className="mb-4 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        {t.allLessons}
      </Link>
      <h2 className="mb-2 px-2 text-sm font-semibold">{lessonTitle}</h2>
    </>
  );

  const sublessonLinks = (
    <SublessonLinks
      lessonSlug={lessonSlug}
      sublessons={sublessons}
      showProgress={showProgress}
      onNavigate={() => setOpen(false)}
    />
  );

  return (
    <div className="border-b border-border md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <MobileSections
        lessonSlug={lessonSlug}
        lessonTitle={lessonTitle}
        sublessons={sublessons}
        open={open}
        onToggle={() => setOpen((v) => !v)}
      >
        {sublessonLinks}
      </MobileSections>

      <nav className="hidden flex-col gap-1 p-4 md:flex">
        {header}
        {sublessonLinks}
      </nav>
    </div>
  );
}
