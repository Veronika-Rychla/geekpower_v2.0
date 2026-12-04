"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { useDictionary } from "@/components/i18n-provider";
import { MultiSelect } from "@/components/multi-select";
import type { LessonOption } from "@/components/words/types";
import { NO_LESSON } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Which lessons' words to practise, kept in the URL (`?lessons=`) so the server builds the queue. */
export function LessonFilter({
  lessons,
  picked,
}: {
  lessons: LessonOption[];
  picked: string[];
}) {
  const t = useDictionary().practice;
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const pick = (values: string[]) =>
    startTransition(() => {
      router.replace(
        values.length > 0
          ? `/practice?lessons=${values.map(encodeURIComponent).join(",")}`
          : "/practice",
        { scroll: false },
      );
    });

  return (
    <div className={cn("max-w-sm transition-opacity", pending && "opacity-60")}>
      <MultiSelect
        singleLine
        ariaLabel={t.lessons}
        placeholder={t.allLessons}
        options={[
          { value: NO_LESSON, label: t.noLesson },
          ...lessons.map((lesson) => ({
            value: lesson.guid,
            label: lesson.title,
            group: lesson.courseTitle,
          })),
        ]}
        value={picked}
        onValueChange={pick}
      />
    </div>
  );
}
