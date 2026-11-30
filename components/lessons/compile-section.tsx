import type { ComponentProps, ReactNode } from "react";
import { compileMDX } from "next-mdx-remote/rsc";

import { ChoiceQuiz } from "@/components/lessons/quiz/choice-quiz";
import {
  QUIZ_PART_COMPONENTS,
  readChoiceQuizParts,
} from "@/components/lessons/quiz/quiz-parts";
import { createQuizCollector, lessonMdxOptions } from "@/lib/mdx/lesson-mdx";
import type { ChoiceQuizResponse } from "@/lib/quizzes";
import type { getInteractions } from "@/lib/lessons";

/**
 * Renders a section's MDX. Its quizzes grade through `onAnswer` and start from
 * the saved `interactions`. Leave those out where answers aren't saved (an
 * Extra): its quizzes start empty.
 */
export async function compileSection(
  source: string,
  onAnswer: ComponentProps<typeof ChoiceQuiz>["onAnswer"],
  interactions?: Awaited<ReturnType<typeof getInteractions>>,
) {
  function QuizBlock({ id, children }: { id: string; children?: ReactNode }) {
    const { question, options } = readChoiceQuizParts(children);
    const saved = interactions?.[id]?.response as
      ChoiceQuizResponse | undefined;
    return (
      <ChoiceQuiz
        key={id}
        onAnswer={onAnswer}
        savesAnswer={interactions !== undefined}
        quizId={id}
        question={question}
        options={options}
        initialSelectedId={saved?.selectedId}
        initialCorrect={saved?.correct}
      />
    );
  }

  const collector = createQuizCollector();
  const { content } = await compileMDX({
    source,
    components: {
      table: (props) => (
        <div className="overflow-x-auto">
          <table {...props} />
        </div>
      ),
      Quiz: QuizBlock,
      ...QUIZ_PART_COMPONENTS,
    },
    options: {
      mdxOptions: lessonMdxOptions(collector.onQuizzes),
      blockJS: true,
    },
  });

  return { content, quizzes: collector.quizzes };
}
