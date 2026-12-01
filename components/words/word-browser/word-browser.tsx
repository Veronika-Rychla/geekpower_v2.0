"use client";

import { useMemo, useState } from "react";

import { useDictionary } from "@/components/i18n-provider";
import { WordCard } from "@/components/words/word-card";
import { WordDialog } from "@/components/words/word-dialog";
import type { LessonOption } from "@/components/words/types";
import { fill } from "@/lib/i18n";
import type { WordView } from "@/lib/types";
import { FilterBar } from "./filter-bar";
import { filterWords, NO_FILTERS } from "./lib";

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
  const [filters, setFilters] = useState(NO_FILTERS);
  const shown = useMemo(() => filterWords(words, filters), [words, filters]);
  const lessonByGuid = useMemo(
    () => new Map(lessons.map((lesson) => [lesson.guid, lesson])),
    [lessons],
  );

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t.title}</h1>
        {canManage && <WordDialog lessons={lessons} />}
      </div>
      {words.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <>
          <FilterBar
            filters={filters}
            onChange={setFilters}
            lessons={lessons}
          />
          <p className="text-sm text-muted-foreground">
            {fill(t.shown, { shown: shown.length, total: words.length })}
          </p>
          {shown.length === 0 && (
            <p className="text-sm text-muted-foreground">{t.noMatch}</p>
          )}
          <ul className="flex flex-col gap-3">
            {shown.map((word) => (
              <li key={word.guid}>
                <WordCard
                  word={word}
                  lesson={lessonByGuid.get(word.lessonGuid ?? "")}
                  lessons={lessons}
                  canManage={canManage}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
