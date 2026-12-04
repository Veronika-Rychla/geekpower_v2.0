"use client";

import { useDictionary } from "@/components/i18n-provider";
import { SpeakButton } from "@/components/words/speak-button";
import type { PracticeCard, WordView } from "@/lib/types";

/** The prompt, and once revealed the answer with the word's details. */
export function CardFace({
  item,
  revealed,
}: {
  item: PracticeCard;
  revealed: boolean;
}) {
  const t = useDictionary();
  const { word, direction } = item;
  const english = <English word={word} />;
  const czech = <Czech word={word} />;

  return (
    <article className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl bg-card p-6 text-center text-card-foreground ring-1 ring-foreground/10">
      <p className="text-xs text-muted-foreground">
        {direction === "en_cs"
          ? t.practice.recallCzech
          : t.practice.recallEnglish}
      </p>
      {direction === "en_cs" ? english : czech}
      {revealed && (
        <>
          <hr className="w-full border-border" />
          {direction === "en_cs" ? czech : english}
          <p className="text-xs text-muted-foreground">
            {t.words.partsOfSpeech[word.partOfSpeech]}
          </p>
          {word.definition && <p className="text-sm">{word.definition}</p>}
          {word.examples[0] && (
            <p className="text-sm text-muted-foreground italic">
              {word.examples[0]}
            </p>
          )}
        </>
      )}
    </article>
  );
}

function English({ word }: { word: WordView }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-center gap-1">
        <h2 className="text-3xl font-semibold">{word.english}</h2>
        <SpeakButton text={word.english} />
      </div>
      {word.pronunciation && (
        <span className="font-mono text-sm text-muted-foreground">
          {word.pronunciation}
        </span>
      )}
    </div>
  );
}

/** The main translation, with the alternatives as a smaller line. */
function Czech({ word }: { word: WordView }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <h2 className="text-3xl font-semibold">{word.czech}</h2>
      {word.czechAlternatives.length > 0 && (
        <span className="text-sm text-muted-foreground">
          {word.czechAlternatives.join(", ")}
        </span>
      )}
    </div>
  );
}
