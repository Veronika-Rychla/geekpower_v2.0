import type { ReactNode } from "react";

import {
  SectionSidebar,
  type SectionSidebarProps,
} from "@/components/sections/section-sidebar";

/** The pages of a lesson or an Extra: its sections beside the open one. */
export function SectionLayout({
  children,
  ...sidebar
}: SectionSidebarProps & { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col md:flex-row">
      <SectionSidebar {...sidebar} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
