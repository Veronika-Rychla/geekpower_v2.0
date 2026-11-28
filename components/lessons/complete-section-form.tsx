import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { completeSublesson } from "@/lib/actions";
import type { Dictionary } from "@/lib/dictionary";
import type { SublessonMeta } from "@/lib/lessons";

/** The student's "finish section" button, enabled once every quiz is answered correctly. */
export function CompleteSectionForm({
  sublesson,
  allQuizzesCorrect,
  t,
}: {
  sublesson: SublessonMeta;
  allQuizzesCorrect: boolean;
  t: Dictionary["lessons"];
}) {
  return (
    <form
      action={completeSublesson.bind(null, sublesson.guid)}
      className="not-prose mt-8 flex flex-col items-start gap-2 border-t border-border pt-6"
    >
      {sublesson.completedAt ? (
        <Button type="submit" variant="outline" disabled className="gap-2">
          <CheckCircle2 className="size-4 text-primary" />
          {t.sectionCompleted}
        </Button>
      ) : (
        <>
          <Button type="submit" disabled={!allQuizzesCorrect}>
            {t.finishSection}
          </Button>
          {!allQuizzesCorrect && (
            <p className="text-xs text-muted-foreground">
              {t.answerQuizzesFirst}
            </p>
          )}
        </>
      )}
    </form>
  );
}
