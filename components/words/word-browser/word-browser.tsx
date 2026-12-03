"use client";

import { useDictionary } from "@/components/i18n-provider";
import { WordDialog } from "@/components/words/word-dialog";
import type { LessonOption } from "@/components/words/types";
import type { WordView } from "@/lib/types";
import { WordResults } from "./word-results";

interface WordBrowserProps {
  words: WordView[];
  /** The lessons this user can open: the lesson filter, the form's picker and the words' lesson links. */
  lessons: LessonOption[];
  /** Shows the create, edit and delete buttons. */
  canManage: boolean;
}

/** /dictionary: the org's words, searched and filtered in the browser. */
export function WordBrowser({ words, lessons, canManage }: WordBrowserProps) {
  const t = useDictionary().words;

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t.title}</h1>
        {canManage && <WordDialog lessons={lessons} />}
      </div>
      {words.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <WordResults
          words={words}
          lessons={lessons}
          lessonFilter
          canManage={canManage}
        />
      )}
    </>
  );
}
