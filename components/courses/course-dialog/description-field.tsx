import type { UseFormRegister } from "react-hook-form";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDictionary } from "@/components/i18n-provider";
import { COURSE_DESCRIPTION_MAX_LENGTH } from "@/lib/actions/constants";
import { fill } from "@/lib/i18n";
import type { CourseFields } from "./types";

/** The course's optional plain-text blurb. */
export function DescriptionField({
  id,
  register,
  error,
}: {
  id: string;
  register: UseFormRegister<CourseFields>;
  error?: string;
}) {
  const t = useDictionary().courses;
  const max = COURSE_DESCRIPTION_MAX_LENGTH;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{t.description}</Label>
      <Textarea
        id={id}
        rows={3}
        className="max-h-48"
        aria-invalid={!!error}
        {...register("description", {
          maxLength: {
            value: max,
            message: fill(t.descriptionTooLong, { max }),
          },
        })}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
