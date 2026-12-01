"use client";

import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import type { OrganizationSummary } from "@/lib/organizations";

/**
 * What moving a teacher out of `from` does: they lose its content, the main org's
 * website bookings, messages and blog, and `from` may be left without a teacher.
 */
export function MoveTeacherConsequences({
  from,
  to,
}: {
  from: OrganizationSummary | undefined;
  to: string;
}) {
  const t = useDictionary().admin;
  const names = { from: from?.name ?? "", to };

  return (
    <>
      <p>{fill(t.moveTeacherDescription, names)}</p>
      {from?.isMain && <p>{fill(t.moveTeacherMainNote, names)}</p>}
      {from && from.teacherCount <= 1 && (
        <p className="font-medium text-destructive">
          {fill(t.leavesWithoutTeacher, names)}
        </p>
      )}
    </>
  );
}
