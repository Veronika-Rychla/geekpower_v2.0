import type { UseFormReturn } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { slugify } from "@/lib/slug";
import type { LessonFields } from "./types";

/** The title input; on a new lesson it also fills in the slug. */
export function LessonTitleField({
  id,
  form,
  isNew,
}: {
  id: string;
  form: UseFormReturn<LessonFields>;
  isNew: boolean;
}) {
  const { common } = useDictionary();
  const { register, setValue, getFieldState } = form;
  const { errors } = form.formState;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{common.title}</Label>
      <Input
        id={id}
        aria-invalid={!!errors.title}
        {...register("title", {
          validate: (value) => value.trim().length > 0 || common.titleRequired,
          maxLength: {
            value: 200,
            message: fill(common.titleTooLong, { max: 200 }),
          },
          onChange: (event) => {
            // A new lesson's slug follows the title until it's edited by hand
            if (isNew && !getFieldState("slug").isDirty) {
              setValue("slug", slugify(event.target.value));
            }
          },
        })}
      />
      {errors.title && (
        <p className="text-sm text-destructive">{errors.title.message}</p>
      )}
    </div>
  );
}
