"use client";

import type { ReactNode } from "react";
import Link from "next/link";

import { DraftBadge } from "@/components/draft-badge";
import { useDictionary } from "@/components/i18n-provider";
import type { CourseMeta } from "@/lib/lessons";

/** The top of a course page: the way back, the title and description. */
export function CourseHeader({
  course,
  actions,
}: {
  course: CourseMeta;
  /** The teacher's buttons, beside the title. */
  actions?: ReactNode;
}) {
  const t = useDictionary().courses;

  return (
    <div className="flex flex-col gap-2">
      <Link
        href="/courses"
        className="self-start text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        {t.back}
      </Link>
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold">{course.title}</h1>
          {course.isDraft && <DraftBadge />}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {course.description && (
        <p className="text-sm whitespace-pre-line text-muted-foreground">
          {course.description}
        </p>
      )}
    </div>
  );
}
