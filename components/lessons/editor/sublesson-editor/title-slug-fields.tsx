import { useState } from "react";
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { SlugField, slugRules } from "@/components/content-form";
import { fill } from "@/lib/i18n";
import { slugify } from "@/lib/slug";
import type { SublessonFields } from "./types";

interface TitleSlugFieldsProps {
  idPrefix: string;
  titleHint?: string;
  isNew: boolean;
  register: UseFormRegister<SublessonFields>;
  setValue: UseFormSetValue<SublessonFields>;
  errors: FieldErrors<SublessonFields>;
}

export function TitleSlugFields({
  idPrefix,
  titleHint,
  isNew,
  register,
  setValue,
  errors,
}: TitleSlugFieldsProps) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.editor;
  /**
   * Whether the name in URL was typed by hand, so a new section's slug stops following the title.
   * Tracked here because getFieldState("slug").isDirty can't tell: subscribing to formState.isDirty
   * makes react-hook-form recompute every field's dirty flag, so the copied slug counts as dirty.
   */
  const [slugEdited, setSlugEdited] = useState(false);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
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
            onChange: (event) => {
              // A new section's slug follows the title until it's edited by hand
              if (isNew && !slugEdited) {
                setValue("slug", slugify(event.target.value));
              }
            },
          })}
        />
        {errors.title ? (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        ) : (
          <p className="text-xs text-muted-foreground">
            {titleHint ?? t.titleHint}
          </p>
        )}
      </div>
      <SlugField
        id={`${idPrefix}-slug`}
        error={errors.slug?.message}
        kind="section"
        warnOnChange={!isNew}
        {...register("slug", {
          ...slugRules(dictionary.lessons.slug),
          // Clearing it lets it follow the title again, like in the lesson dialog
          onChange: (event) => {
            setSlugEdited(event.target.value !== "");
          },
        })}
      />
    </div>
  );
}
