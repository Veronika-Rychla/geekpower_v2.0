"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { LessonForm } from "./lesson-form";
import type { LessonDialogProps } from "./types";

/** Create or edit a lesson's title, name in URL (slug), course and draft state. Its sections are edited separately. */
export function LessonDialog(props: LessonDialogProps) {
  const { lesson } = props;
  const [open, setOpen] = useState(false);
  const t = useDictionary().lessons;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {lesson ? (
        <DialogTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t.editLesson}
              title={t.editLesson}
            />
          }
        >
          <Pencil className="size-3.5" />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button size="sm" />}>
          <Plus className="size-3.5" />
          {t.newLesson}
        </DialogTrigger>
      )}
      <DialogContent>
        {/* Remounted on every open so a cancelled edit doesn't linger */}
        {open && <LessonForm {...props} onSuccess={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
}
