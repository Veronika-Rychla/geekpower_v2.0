"use client";

import { useState } from "react";

import { EditToggle } from "@/components/edit-toggle";
import { ExtraDialog } from "@/components/extras/extra-dialog";
import { useDictionary } from "@/components/i18n-provider";
import { SortableItem, SortableList } from "@/components/sortable";
import { reorderExtras } from "@/lib/actions";
import type { ExtraMeta } from "@/lib/extras";
import { ExtraCard } from "./extra-card";

/**
 * The teacher's view of /extra: every Extra of the org with its sections. As on
 * a course page, the management controls show only in edit mode.
 */
export function ExtraManager({ extras }: { extras: ExtraMeta[] }) {
  const [editing, setEditing] = useState(false);
  const t = useDictionary().extras;

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t.title}</h1>
        <div className="flex items-center gap-2">
          {editing && <ExtraDialog />}
          <EditToggle
            editing={editing}
            onToggle={() => setEditing((value) => !value)}
          />
        </div>
      </div>

      {extras.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.none}</p>
      ) : (
        <SortableList
          items={extras}
          saveError={t.reorderFailed}
          save={reorderExtras}
          className="flex flex-col gap-4"
        >
          {(extra) => (
            <SortableItem
              key={extra.guid}
              id={extra.guid}
              handleLabel={t.drag}
              disabled={!editing}
              className="gap-2"
            >
              <ExtraCard extra={extra} editing={editing} />
            </SortableItem>
          )}
        </SortableList>
      )}
    </>
  );
}
