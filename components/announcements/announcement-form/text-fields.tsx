import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import type { AnnouncementFields } from "./types";

/** The announcement's title and text. */
export function TextFields({
  idPrefix,
  register,
  errors,
}: {
  idPrefix: string;
  register: UseFormRegister<AnnouncementFields>;
  errors: FieldErrors<AnnouncementFields>;
}) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.announcements;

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
        <Label htmlFor={`${idPrefix}-body`}>{t.text}</Label>
        <Textarea
          id={`${idPrefix}-body`}
          rows={6}
          className="max-h-80"
          aria-invalid={!!errors.body}
          {...register("body", {
            validate: (value) => value.trim().length > 0 || t.textRequired,
          })}
        />
        {errors.body && (
          <p className="text-sm text-destructive">{errors.body.message}</p>
        )}
      </div>
    </>
  );
}
