import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import type { BlogPostFields } from "./types";

export function TitleSummaryFields({
  idPrefix,
  register,
  errors,
}: {
  idPrefix: string;
  register: UseFormRegister<BlogPostFields>;
  errors: FieldErrors<BlogPostFields>;
}) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.blog;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-title`}>{common.title}</Label>
        <Input
          id={`${idPrefix}-title`}
          aria-invalid={!!errors.title}
          {...register("title", {
            validate: (value) =>
              value.trim().length > 0 || common.titleRequired,
            maxLength: {
              value: 200,
              message: fill(common.titleTooLong, { max: 200 }),
            },
          })}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-summary`}>{t.summary}</Label>
        <Textarea
          id={`${idPrefix}-summary`}
          rows={2}
          className="min-h-0"
          aria-invalid={!!errors.summary}
          {...register("summary", {
            validate: (value) => value.trim().length > 0 || t.summaryRequired,
            maxLength: {
              value: 1000,
              message: fill(t.summaryTooLong, { max: 1000 }),
            },
          })}
        />
        {errors.summary && (
          <p className="text-sm text-destructive">{errors.summary.message}</p>
        )}
      </div>
    </>
  );
}
