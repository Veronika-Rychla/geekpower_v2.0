"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDictionary } from "@/components/i18n-provider";
import { NativeSelect, SelectOption } from "@/components/words/native-select";
import type { LessonOption } from "@/components/words/types";
import { PARTS_OF_SPEECH, WORD_CATEGORIES } from "@/lib/types";
import { hasFilters, NO_FILTERS, NO_LESSON, type WordFilters } from "./lib";

/** The search box and the field, part of speech and lesson pickers. */
export function FilterBar({
  filters,
  onChange,
  lessons,
}: {
  filters: WordFilters;
  onChange: (filters: WordFilters) => void;
  lessons: LessonOption[];
}) {
  const t = useDictionary().words;
  const set = (patch: Partial<WordFilters>) =>
    onChange({ ...filters, ...patch });

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={filters.query}
          onChange={(event) => set({ query: event.target.value })}
          placeholder={t.search}
          aria-label={t.searchLabel}
          className="pl-8"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <NativeSelect
          aria-label={t.category}
          value={filters.category}
          onChange={(event) =>
            set({ category: event.target.value as WordFilters["category"] })
          }
        >
          <SelectOption value="">{t.allCategories}</SelectOption>
          {WORD_CATEGORIES.map((category) => (
            <SelectOption key={category} value={category}>
              {t.categories[category]}
            </SelectOption>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label={t.partOfSpeech}
          value={filters.partOfSpeech}
          onChange={(event) =>
            set({
              partOfSpeech: event.target.value as WordFilters["partOfSpeech"],
            })
          }
        >
          <SelectOption value="">{t.allPartsOfSpeech}</SelectOption>
          {PARTS_OF_SPEECH.map((part) => (
            <SelectOption key={part} value={part}>
              {t.partsOfSpeech[part]}
            </SelectOption>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label={t.lesson}
          value={filters.lesson}
          onChange={(event) => set({ lesson: event.target.value })}
        >
          <SelectOption value="">{t.allLessons}</SelectOption>
          <SelectOption value={NO_LESSON}>{t.noLessonFilter}</SelectOption>
          {lessons.map((lesson) => (
            <SelectOption key={lesson.guid} value={lesson.guid}>
              {lesson.title}
            </SelectOption>
          ))}
        </NativeSelect>
        <Button
          type="button"
          variant="ghost"
          disabled={!hasFilters(filters)}
          onClick={() => onChange(NO_FILTERS)}
        >
          <X />
          {t.clearFilters}
        </Button>
      </div>
    </div>
  );
}
