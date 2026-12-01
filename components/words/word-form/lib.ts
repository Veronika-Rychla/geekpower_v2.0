import type { WordInput, WordView } from "@/lib/types";
import type { WordFields } from "./types";

/** The form's starting values: the word being edited, or an empty general noun. */
export function toFields(word: WordView | undefined): WordFields {
  return {
    english: word?.english ?? "",
    czech: word?.czech ?? "",
    czechAlternatives: (word?.czechAlternatives ?? []).map((value) => ({
      value,
    })),
    pronunciation: word?.pronunciation ?? "",
    definition: word?.definition ?? "",
    examples: word?.examples.join("\n") ?? "",
    lessonGuid: word?.lessonGuid ?? "",
    categories: word?.categories ?? ["general"],
    partOfSpeech: word?.partOfSpeech ?? "noun",
  };
}

/** What the server actions take: one example per non-empty line, alternatives as plain strings. */
export function toInput(fields: WordFields): WordInput {
  return {
    ...fields,
    examples: fields.examples
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line !== ""),
    czechAlternatives: fields.czechAlternatives
      .map(({ value }) => value.trim())
      .filter((value) => value !== ""),
    lessonGuid: fields.lessonGuid || null,
  };
}
