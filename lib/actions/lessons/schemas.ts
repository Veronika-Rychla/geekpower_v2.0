import { z } from "zod";
import type { Dictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";
import { compileLessonSource } from "@/lib/mdx/lesson-mdx";
import { SLUG_MAX_LENGTH, SLUG_PATTERN } from "@/lib/slug";
import { CONTENT_TITLE_MAX_LENGTH } from "@/lib/actions/constants";
import {
  type ErrorMessages,
  guidSchema,
  parseForForm,
} from "@/lib/actions/input";

export const SUBLESSON_BODY_MAX_LENGTH = 200_000;

export function lessonSchema(e: ErrorMessages) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, e.titleRequired)
      .max(
        CONTENT_TITLE_MAX_LENGTH,
        fill(e.titleTooLong, { max: CONTENT_TITLE_MAX_LENGTH }),
      ),
    slug: z
      .string()
      .trim()
      .min(1, e.slugRequired)
      .max(SLUG_MAX_LENGTH, fill(e.slugTooLong, { max: SLUG_MAX_LENGTH }))
      .regex(SLUG_PATTERN, e.slugPattern),
    isDraft: z.boolean(),
  });
}

/** A lesson's own fields: also which course it's in. */
export function lessonDetailsSchema(e: ErrorMessages) {
  return lessonSchema(e).extend({ courseGuid: guidSchema });
}

function sublessonSchema(e: ErrorMessages) {
  return lessonSchema(e).extend({
    body: z
      .string()
      .trim()
      .min(1, e.contentRequired)
      .max(
        SUBLESSON_BODY_MAX_LENGTH,
        fill(e.contentTooLong, { max: SUBLESSON_BODY_MAX_LENGTH }),
      ),
  });
}

export type LessonInput = { title: string; slug: string; isDraft: boolean };
export type LessonDetailsInput = LessonInput & { courseGuid: string };
export type SublessonInput = LessonInput & { body: string };

/** Like `parseForForm`, then also requires the body to compile. */
export async function parseSublessonInput(
  input: unknown,
  dictionary: Dictionary,
): Promise<
  { error: string } | { data: z.infer<ReturnType<typeof sublessonSchema>> }
> {
  const parsed = parseForForm(sublessonSchema(dictionary.errors), input);
  if ("error" in parsed) return parsed;
  const compiled = await compileLessonSource(parsed.data.body, dictionary.mdx);
  if ("error" in compiled) {
    return {
      error: fill(dictionary.errors.contentInvalid, { error: compiled.error }),
    };
  }
  return parsed;
}
