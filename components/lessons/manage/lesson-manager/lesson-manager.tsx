"use client";

import { useState } from "react";
import { Check, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";
import { LessonDialog } from "@/components/lessons/manage/lesson-dialog";
import { reorderLessons } from "@/lib/actions";
import type { LessonMeta } from "@/lib/lessons";
import { LessonCard } from "./lesson-card";
import { SortableItem } from "./sortable-item";
import { SortableList } from "./sortable-list";

/**
 * The teacher's view of /lessons: every lesson and section. The management
 * controls (add, edit, delete, drag-and-drop reordering) stay hidden until the
 * Edit button in the header turns edit mode on.
 */
export function LessonManager({ lessons }: { lessons: LessonMeta[] }) {
  const [editing, setEditing] = useState(false);
  const t = useDictionary().lessons;

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t.title}</h1>
        <div className="flex items-center gap-2">
          {editing && <LessonDialog />}
          <Button
            variant={editing ? "default" : "outline"}
            size="sm"
            aria-pressed={editing}
            onClick={() => setEditing((value) => !value)}
          >
            {editing ? (
              <Check className="size-3.5" />
            ) : (
              <Pencil className="size-3.5" />
            )}
            {editing ? t.done : t.addEdit}
          </Button>
        </div>
      </div>

      {lessons.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.none}</p>
      ) : (
        <SortableList
          items={lessons}
          saveError={t.reorderFailedLessons}
          save={reorderLessons}
          className="flex flex-col gap-4"
        >
          {(lesson) => (
            <SortableItem
              key={lesson.guid}
              id={lesson.guid}
              handleLabel={t.dragLesson}
              disabled={!editing}
              className="gap-2"
            >
              <LessonCard lesson={lesson} editing={editing} />
            </SortableItem>
          )}
        </SortableList>
      )}
    </>
  );
}
