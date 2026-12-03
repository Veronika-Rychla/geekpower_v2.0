"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDictionary } from "@/components/i18n-provider";
import { MultiSelect } from "@/components/multi-select";
import type { LessonOption } from "@/components/words/types";
import { PARTS_OF_SPEECH, WORD_CATEGORIES } from "@/lib/types";
import { cn } from "@/lib/utils";
import { hasFilters, NO_FILTERS, NO_LESSON, type WordFilters } from "./lib";

/** The search box and the field, part of speech and lesson multi-selects. */
export function FilterBar({
  filters,
  onChange,
  lessons,
}: {
  filters: WordFilters;
  onChange: (filters: WordFilters) => void;
  /** Omit to leave out the lesson multi-select. */
  lessons?: LessonOption[];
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
      <div
        className={cn(
          "grid items-start gap-2",
          lessons
            ? "sm:grid-cols-[repeat(3,minmax(0,1fr))_auto]"
            : "sm:grid-cols-[repeat(2,minmax(0,1fr))_auto]",
        )}
      >
        <MultiSelect
          singleLine
          ariaLabel={t.category}
          placeholder={t.allCategories}
          options={WORD_CATEGORIES.map((category) => ({
            value: category,
            label: t.categories[category],
          }))}
          value={filters.categories}
          onValueChange={(categories) => set({ categories })}
        />
        <MultiSelect
          singleLine
          ariaLabel={t.partOfSpeech}
          placeholder={t.allPartsOfSpeech}
          options={PARTS_OF_SPEECH.map((part) => ({
            value: part,
            label: t.partsOfSpeech[part],
          }))}
          value={filters.partsOfSpeech}
          onValueChange={(partsOfSpeech) => set({ partsOfSpeech })}
        />
        {lessons && (
          <MultiSelect
            singleLine
            ariaLabel={t.lesson}
            placeholder={t.allLessons}
            options={[
              { value: NO_LESSON, label: t.noLessonFilter },
              ...lessons.map((lesson) => ({
                value: lesson.guid,
                label: lesson.title,
                group: lesson.courseTitle,
              })),
            ]}
            value={filters.lessons}
            onValueChange={(lessons) => set({ lessons })}
          />
        )}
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
