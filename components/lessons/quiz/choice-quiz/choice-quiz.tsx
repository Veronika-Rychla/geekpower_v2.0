"use client";

import { useState, useTransition, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { RenderedChoiceOption } from "@/components/lessons/quiz/quiz-parts";
import { useDictionary } from "@/components/i18n-provider";
import { OptionButton } from "./option-button";
import { QuizResult } from "./quiz-result";

interface ChoiceQuizProps {
  /** Server action that grades an answer; a lesson's also saves it. */
  onAnswer: (quizId: string, answer: string) => Promise<{ correct: boolean }>;
  /** False in an Extra; it only changes the wording of a failed check. */
  savesAnswer: boolean;
  quizId: string;
  question: ReactNode;
  options: RenderedChoiceOption[];
  /** The saved answer, if any. */
  initialSelectedId?: string;
  initialCorrect?: boolean;
}

/** A single-choice quiz on a section page. The server grades the answer; the correct one never reaches the browser. */
export function ChoiceQuiz({
  onAnswer,
  savesAnswer,
  quizId,
  question,
  options,
  initialSelectedId,
  initialCorrect,
}: ChoiceQuizProps) {
  const t = useDictionary().quiz;
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId ?? null,
  );
  // null until graded
  const [correct, setCorrect] = useState<boolean | null>(
    initialSelectedId ? (initialCorrect ?? false) : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const submitted = correct !== null;

  function handleCheck() {
    if (!selectedId) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await onAnswer(quizId, selectedId);
        setCorrect(result.correct);
      } catch {
        setError(savesAnswer ? t.saveFailed : t.checkFailed);
      }
    });
  }

  function handleRedo() {
    setSelectedId(null);
    setCorrect(null);
  }

  return (
    <Card className="not-prose my-8 gap-4 p-6">
      <div className="font-medium text-foreground">{question}</div>

      <div className="flex flex-col gap-2">
        {options.map((option) => (
          <OptionButton
            key={option.id}
            content={option.content}
            isSelected={selectedId === option.id}
            submitted={submitted}
            correct={correct}
            disabled={submitted || isPending}
            onSelect={() => setSelectedId(option.id)}
          />
        ))}
      </div>

      {submitted ? (
        <QuizResult correct={correct} onRedo={handleRedo} />
      ) : (
        <div className="flex flex-col items-start gap-2">
          <Button
            type="button"
            disabled={!selectedId || isPending}
            onClick={handleCheck}
          >
            {isPending ? t.checking : t.check}
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      )}
    </Card>
  );
}
