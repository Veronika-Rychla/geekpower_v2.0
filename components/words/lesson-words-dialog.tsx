"use client";

import { BookA } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { WordResults } from "@/components/words/word-browser";
import { fill } from "@/lib/i18n";
import type { WordView } from "@/lib/types";

/** A button on a lesson's card that opens the dictionary of just that lesson, read-only. */
export function LessonWordsDialog({
  lessonTitle,
  words,
}: {
  lessonTitle: string;
  words: WordView[];
}) {
  const t = useDictionary().words;

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm" className="relative z-10" />
        }
      >
        <BookA className="size-3.5" />
        {t.lessonDictionary}
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-4 overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {fill(t.lessonDictionaryTitle, { lesson: lessonTitle })}
          </DialogTitle>
        </DialogHeader>
        {words.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.lessonEmpty}</p>
        ) : (
          <WordResults
            words={words}
            lessons={[]}
            lessonFilter={false}
            canManage={false}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
