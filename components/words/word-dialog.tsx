"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { WordForm } from "@/components/words/word-form";
import type { LessonOption } from "@/components/words/types";
import type { WordView } from "@/lib/types";

/** Pass `word` to edit it (a pencil button); omit it to create one (a "New" button). */
export function WordDialog({
  word,
  lessons,
}: {
  word?: WordView;
  lessons: LessonOption[];
}) {
  const [open, setOpen] = useState(false);
  const { common, words: t } = useDictionary();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {word ? (
        <DialogTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label={t.editLabel} />
          }
        >
          <Pencil className="size-3.5" />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button size="sm" />}>
          <Plus className="size-3.5" />
          {common.new}
        </DialogTrigger>
      )}
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <WordForm
          word={word}
          lessons={lessons}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
