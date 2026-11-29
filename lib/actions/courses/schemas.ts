import { z } from "zod";
import { fill } from "@/lib/i18n";
import { COURSE_DESCRIPTION_MAX_LENGTH } from "@/lib/actions/constants";
import type { ErrorMessages } from "@/lib/actions/input";
import { lessonSchema, type LessonInput } from "@/lib/actions/lessons/schemas";

/** A course has a lesson's fields (title, name in URL, draft) plus a plain-text description. */
export function courseSchema(e: ErrorMessages) {
  return lessonSchema(e).extend({
    description: z
      .string()
      .trim()
      .max(
        COURSE_DESCRIPTION_MAX_LENGTH,
        fill(e.descriptionTooLong, { max: COURSE_DESCRIPTION_MAX_LENGTH }),
      ),
  });
}

export type CourseInput = LessonInput & { description: string };
