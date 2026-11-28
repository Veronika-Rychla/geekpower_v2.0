import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { BLOG_POST_TYPES } from "@/lib/types";
import type { BlogPostFields } from "./types";

/** The post's types, with the estimated read time beside them. */
export function TypeFields({
  register,
  errors,
  readTime,
}: {
  register: UseFormRegister<BlogPostFields>;
  errors: FieldErrors<BlogPostFields>;
  readTime: number;
}) {
  const t = useDictionary().blog;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="sr-only">{t.type}</legend>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span aria-hidden className="text-sm leading-none font-medium">
            {t.type}
          </span>
          {BLOG_POST_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                value={type}
                className="size-4 accent-primary"
                {...register("type", {
                  validate: (value) => value.length > 0 || t.typeRequired,
                })}
              />
              {t.types[type]}
            </label>
          ))}
        </div>
        <span className="text-sm text-muted-foreground">
          {fill(t.estimatedRead, { minutes: readTime })}
        </span>
      </div>
      {errors.type && (
        <p className="text-sm text-destructive">{errors.type.message}</p>
      )}
    </fieldset>
  );
}
