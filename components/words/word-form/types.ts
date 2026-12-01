import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { LessonOption } from "@/components/words/types";
import type { PartOfSpeech, WordCategory, WordView } from "@/lib/types";

/** The form's values: examples as one per line, no lesson as "", alternatives as objects (useFieldArray). */
export interface WordFields {
  english: string;
  czech: string;
  czechAlternatives: { value: string }[];
  pronunciation: string;
  definition: string;
  examples: string;
  lessonGuid: string;
  categories: WordCategory[];
  partOfSpeech: PartOfSpeech;
}

export interface WordFormProps {
  /** When set, the form edits this word; otherwise it creates a new one. */
  word?: WordView;
  lessons: LessonOption[];
  onSuccess: () => void;
}

/** What each group of fields gets from the form. */
export interface FieldGroupProps {
  idPrefix: string;
  register: UseFormRegister<WordFields>;
  errors: FieldErrors<WordFields>;
}
