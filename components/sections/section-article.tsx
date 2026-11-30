import type { ReactNode } from "react";

import { TeacherBar } from "@/components/sections/teacher-bar";
import type { Dictionary } from "@/lib/dictionary";

/** An open section's content, with the teachers' bar above it. */
export function SectionArticle({
  isTeacher,
  isDraft,
  editHref,
  t,
  children,
}: {
  isTeacher: boolean;
  isDraft: boolean;
  /** The section's editor. */
  editHref: string;
  t: Dictionary["lessons"];
  children: ReactNode;
}) {
  return (
    <article className="prose prose-invert w-full max-w-3xl px-4 py-8 sm:px-8">
      {isTeacher && <TeacherBar isDraft={isDraft} editHref={editHref} t={t} />}
      {children}
    </article>
  );
}
