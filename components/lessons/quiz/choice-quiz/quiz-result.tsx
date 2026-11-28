import { Button } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

/** The verdict on a graded answer, with a retry after a wrong one. */
export function QuizResult({
  correct,
  onRedo,
}: {
  correct: boolean | null;
  onRedo: () => void;
}) {
  const t = useDictionary().quiz;
  return (
    <div className="flex items-center gap-3">
      <p
        className={cn(
          "text-sm font-medium",
          correct ? "text-green-600 dark:text-green-400" : "text-destructive",
        )}
      >
        {correct ? t.correct : t.incorrect}
      </p>
      {!correct && (
        <Button type="button" variant="outline" size="sm" onClick={onRedo}>
          {t.redo}
        </Button>
      )}
    </div>
  );
}
