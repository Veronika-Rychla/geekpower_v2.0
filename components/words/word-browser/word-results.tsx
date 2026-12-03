"use client";

import { useMemo, useState } from "react";

import { useDictionary } from "@/components/i18n-provider";
import { WordCard } from "@/components/words/word-card";
import type { LessonOption } from "@/components/words/types";
import { fill } from "@/lib/i18n";
import type { WordView } from "@/lib/types";
import { FilterBar } from "./filter-bar";
import { filterWords, NO_FILTERS } from "./lib";

interface WordResultsProps {
  /** Not empty: the caller shows its own empty state. */
  words: WordView[];
  /** The lessons this user can open: the form's picker and the words' lesson links. */
  lessons: LessonOption[];
  /** Shows the lesson multi-select. */
  lessonFilter: boolean;
  /** Shows the edit and delete buttons. */
  canManage: boolean;
}

/** The search and filters over the words, how many match, and the matching words. */
export function WordResults({
  words,
  lessons,
  lessonFilter,
  canManage,
}: WordResultsProps) {
  const t = useDictionary().words;
  const [filters, setFilters] = useState(NO_FILTERS);
  const shown = useMemo(() => filterWords(words, filters), [words, filters]);
  const lessonByGuid = useMemo(
    () => new Map(lessons.map((lesson) => [lesson.guid, lesson])),
    [lessons],
  );

  return (
    <>
      <FilterBar
        filters={filters}
        onChange={setFilters}
        lessons={lessonFilter ? lessons : undefined}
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
  );
}
