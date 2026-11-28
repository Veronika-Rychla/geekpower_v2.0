import { SLUG_MAX_LENGTH, SLUG_PATTERN } from "@/lib/slug";
import type { Dictionary } from "@/lib/dictionary";
import { fill } from "@/lib/i18n";

/** Validation for the slug input, in the given language (`lessons.slug`). */
export function slugRules(t: Dictionary["lessons"]["slug"]) {
  return {
    validate: (value: string) => value.trim().length > 0 || t.required,
    maxLength: {
      value: SLUG_MAX_LENGTH,
      message: fill(t.tooLong, { max: SLUG_MAX_LENGTH }),
    },
    pattern: { value: SLUG_PATTERN, message: t.pattern },
  };
}
