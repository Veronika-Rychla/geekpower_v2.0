"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";

import { DeleteDialog } from "@/components/delete-dialog";
import { useDictionary } from "@/components/i18n-provider";
import { SpeakButton } from "@/components/words/speak-button";
import { WordDialog } from "@/components/words/word-dialog";
import type { LessonOption } from "@/components/words/types";
import { deleteWord } from "@/lib/actions";
import { fill } from "@/lib/i18n";
import type { WordView } from "@/lib/types";

interface WordCardProps {
  word: WordView;
  /** The word's lesson, if this user can open it. */
  lesson: LessonOption | undefined;
  lessons: LessonOption[];
  canManage: boolean;
}

export function WordCard({ word, lesson, lessons, canManage }: WordCardProps) {
  const t = useDictionary().words;

  return (
    <article className="flex flex-col gap-2 rounded-xl bg-card p-4 text-sm text-card-foreground shadow-xs ring-1 ring-foreground/10">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-x-1">
            <h2 className="text-lg font-semibold">{word.english}</h2>
            <SpeakButton text={word.english} />
            {word.pronunciation && (
              <span className="font-mono text-muted-foreground">
                {word.pronunciation}
              </span>
            )}
          </div>
          <p className="text-base">
            {word.czech}
            {word.czechAlternatives.length > 0 && (
              <span className="text-sm text-muted-foreground">
                {" "}
                (
                {fill(t.alsoCzech, {
                  words: word.czechAlternatives.join(", "),
                })}
                )
              </span>
            )}
          </p>
        </div>
        {canManage && (
          <div className="flex shrink-0 gap-1">
            <WordDialog word={word} lessons={lessons} />
            <DeleteDialog
              item="word"
              title={word.english}
              onDelete={deleteWord.bind(null, word.guid)}
            />
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {word.categories.map((category) => (
          <span
            key={category}
            className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary"
          >
            {t.categories[category]}
          </span>
        ))}
        <span className="text-muted-foreground italic">
          {t.partsOfSpeech[word.partOfSpeech]}
        </span>
        {lesson && (
          <Link
            href={`/lessons/${lesson.slug}`}
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            <BookOpen className="size-3.5" />
            {lesson.title}
          </Link>
        )}
      </div>
      {word.definition && (
        <p className="whitespace-pre-wrap">{word.definition}</p>
      )}
      {word.examples.length > 0 && (
        <ul className="list-disc pl-5 text-muted-foreground italic">
          {word.examples.map((example, index) => (
            <li key={index}>{example}</li>
          ))}
        </ul>
      )}
    </article>
  );
}
