import type { UseFormReturn } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { slugify } from "@/lib/slug";

type TitleSlugValues = { title: string; slug: string };

/** The title input of a course or lesson form; on a new item it also fills in the slug. */
export function TitleField<T extends TitleSlugValues>({
  id,
  form,
  isNew,
}: {
  id: string;
  form: UseFormReturn<T>;
  isNew: boolean;
}) {
  const { common } = useDictionary();
  // Only `title` and `slug` are used, which every T has
  const { register, setValue, getFieldState, formState } =
    form as unknown as UseFormReturn<TitleSlugValues>;
  const { errors } = formState;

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
            // A new item's slug follows the title until it's edited by hand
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
