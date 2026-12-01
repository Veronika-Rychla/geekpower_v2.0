import { z } from "zod";
import { fill } from "@/lib/i18n";
import type { ErrorMessages } from "@/lib/actions/input";
import {
  PARTS_OF_SPEECH,
  WORD_ALTERNATIVES_MAX_COUNT,
  WORD_CATEGORIES,
  WORD_DEFINITION_MAX_LENGTH,
  WORD_EXAMPLE_MAX_LENGTH,
  WORD_EXAMPLES_MAX_COUNT,
  WORD_TEXT_MAX_LENGTH,
} from "@/lib/types";

function termSchema(required: string, e: ErrorMessages) {
  return z
    .string()
    .trim()
    .min(1, required)
    .max(
      WORD_TEXT_MAX_LENGTH,
      fill(e.wordTooLong, { max: WORD_TEXT_MAX_LENGTH }),
    );
}

/** Other Czech translations: blanks and repeats dropped, at most WORD_ALTERNATIVES_MAX_COUNT. */
function alternativesSchema(e: ErrorMessages) {
  return z
    .array(
      z
        .string()
        .trim()
        .max(
          WORD_TEXT_MAX_LENGTH,
          fill(e.wordTooLong, { max: WORD_TEXT_MAX_LENGTH }),
        ),
    )
    .transform((words) => [...new Set(words.filter((word) => word !== ""))])
    .pipe(
      z
        .array(z.string())
        .max(
          WORD_ALTERNATIVES_MAX_COUNT,
          fill(e.alternativesTooMany, { max: WORD_ALTERNATIVES_MAX_COUNT }),
        ),
    );
}

export function wordSchema(e: ErrorMessages) {
  return z.object({
    english: termSchema(e.englishRequired, e),
    czech: termSchema(e.czechRequired, e),
    czechAlternatives: alternativesSchema(e),
    pronunciation: z
      .string()
      .trim()
      .max(
        WORD_TEXT_MAX_LENGTH,
        fill(e.wordTooLong, { max: WORD_TEXT_MAX_LENGTH }),
      ),
    definition: z
      .string()
      .trim()
      .max(
        WORD_DEFINITION_MAX_LENGTH,
        fill(e.definitionTooLong, { max: WORD_DEFINITION_MAX_LENGTH }),
      ),
    examples: z
      .array(
        z
          .string()
          .trim()
          .max(
            WORD_EXAMPLE_MAX_LENGTH,
            fill(e.exampleTooLong, { max: WORD_EXAMPLE_MAX_LENGTH }),
          ),
      )
      .transform((examples) => examples.filter((example) => example !== ""))
      .pipe(
        z
          .array(z.string())
          .max(
            WORD_EXAMPLES_MAX_COUNT,
            fill(e.examplesTooMany, { max: WORD_EXAMPLES_MAX_COUNT }),
          ),
      ),
    lessonGuid: z.uuid().nullable(),
    categories: z
      .array(z.enum(WORD_CATEGORIES))
      .min(1, e.categoryRequired)
      .transform((categories) => [...new Set(categories)]),
    partOfSpeech: z.enum(PARTS_OF_SPEECH),
  });
}
