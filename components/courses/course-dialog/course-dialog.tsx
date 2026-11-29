"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { CourseForm } from "./course-form";
import type { CourseDialogProps } from "./types";

/** Create or edit a course's title, name in URL (slug), description and draft state. */
export function CourseDialog({ course }: CourseDialogProps) {
  const [open, setOpen] = useState(false);
  const t = useDictionary().courses;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {course ? (
        <DialogTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t.editCourse}
              title={t.editCourse}
            />
          }
        >
          <Pencil className="size-3.5" />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button size="sm" />}>
          <Plus className="size-3.5" />
          {t.newCourse}
        </DialogTrigger>
      )}
      <DialogContent>
        {/* Remounted on every open so a cancelled edit doesn't linger */}
        {open && (
          <CourseForm course={course} onSuccess={() => setOpen(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}
