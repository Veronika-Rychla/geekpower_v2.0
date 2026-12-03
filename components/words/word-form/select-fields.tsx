import type { UseFormRegister } from "react-hook-form";

import { useDictionary } from "@/components/i18n-provider";
import {
  NativeSelect,
  SelectOption,
  SelectOptionGroup,
} from "@/components/words/native-select";
import type { LessonOption } from "@/components/words/types";
import { PARTS_OF_SPEECH } from "@/lib/types";
import { Field } from "./field";
import type { WordFields } from "./types";

/** The lessons by course title, in the order each course first appears. */
function groupByCourse(lessons: LessonOption[]) {
  const courses = new Map<string, LessonOption[]>();
  for (const lesson of lessons) {
    const course = courses.get(lesson.courseTitle);
    if (course) course.push(lesson);
    else courses.set(lesson.courseTitle, [lesson]);
  }
  return courses;
}

/** The part of speech and the lesson. */
export function SelectFields({
  idPrefix,
  register,
  lessons,
}: {
  idPrefix: string;
  register: UseFormRegister<WordFields>;
  lessons: LessonOption[];
}) {
  const t = useDictionary().words;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id={`${idPrefix}-part`} label={t.partOfSpeech}>
        <NativeSelect id={`${idPrefix}-part`} {...register("partOfSpeech")}>
          {PARTS_OF_SPEECH.map((part) => (
            <SelectOption key={part} value={part}>
              {t.partsOfSpeech[part]}
            </SelectOption>
          ))}
        </NativeSelect>
      </Field>
      <Field id={`${idPrefix}-lesson`} label={t.lesson}>
        <NativeSelect id={`${idPrefix}-lesson`} {...register("lessonGuid")}>
          <SelectOption value="">{t.noLesson}</SelectOption>
          {[...groupByCourse(lessons)].map(([course, courseLessons]) => (
            <SelectOptionGroup key={course} label={course}>
              {courseLessons.map((lesson) => (
                <SelectOption key={lesson.guid} value={lesson.guid}>
                  {lesson.title}
                </SelectOption>
              ))}
            </SelectOptionGroup>
          ))}
        </NativeSelect>
      </Field>
    </div>
  );
}
