"use client";

import { useState } from "react";
import Link from "next/link";

import type { CourseRef, SublessonMeta } from "@/lib/lessons";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { MobileSections } from "./mobile-sections";
import { SublessonLinks } from "./sublesson-links";

interface LessonSidebarProps {
  /** The lesson's course, linked as the way back. */
  course: CourseRef;
  lessonSlug: string;
  lessonTitle: string;
  sublessons: SublessonMeta[];
  showProgress: boolean;
}

export function LessonSidebar({
  course,
  lessonSlug,
  lessonTitle,
  sublessons,
  showProgress,
}: LessonSidebarProps) {
  const [open, setOpen] = useState(false);
  const t = useDictionary().courses;
  const back = {
    href: `/courses/${course.slug}`,
    label: fill(t.backToCourse, { course: course.title }),
  };

  const header = (
    <>
      <Link
        href={back.href}
        className="mb-4 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        {back.label}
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
        back={back}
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
