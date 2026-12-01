import type { WordInput, WordView } from "@/lib/types";
import type { WordFields } from "./types";

/** The form's starting values: the word being edited, or an empty general noun. */
export function toFields(word: WordView | undefined): WordFields {
  return {
    english: word?.english ?? "",
    czech: word?.czech ?? "",
    pronunciation: word?.pronunciation ?? "",
    definition: word?.definition ?? "",
    examples: word?.examples.join("\n") ?? "",
    lessonGuid: word?.lessonGuid ?? "",
    categories: word?.categories ?? ["general"],
    partOfSpeech: word?.partOfSpeech ?? "noun",
  };
}

/** What the server actions take: one example per non-empty line. */
export function toInput(fields: WordFields): WordInput {
  return {
    ...fields,
    examples: fields.examples
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line !== ""),
    lessonGuid: fields.lessonGuid || null,
  };
}
