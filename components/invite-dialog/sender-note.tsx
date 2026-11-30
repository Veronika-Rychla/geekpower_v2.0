"use client";

import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import type { InviteEmailDraft } from "@/lib/types";

/** Who the invite comes from, with a warning when it can't be the teacher's own address. */
export function SenderNote({ draft }: { draft: InviteEmailDraft }) {
  const t = useDictionary().invite;
  const domain = draft.from.split("@")[1] ?? "";

  return (
    <>
      <span className="mt-1 block">{fill(t.from, { from: draft.from })}</span>
      {draft.fromFallback && (
        <span role="note" className="mt-1 block text-destructive">
          {fill(t.fromFallback, { from: draft.from, domain })}
        </span>
      )}
    </>
  );
}
