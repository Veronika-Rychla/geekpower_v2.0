import { useId } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { meetingUrlSchema } from "@/lib/actions/bookings/meeting-url-schema";
import { MEETING_URL_MAX_LENGTH } from "@/lib/types";

interface LinkFormProps {
  /** The saved link, or "" when there's none. */
  defaultValue: string;
  onCancel: () => void;
  onSave: (url: string) => Promise<void>;
}

export function LinkForm({ defaultValue, onCancel, onSave }: LinkFormProps) {
  const dictionary = useDictionary();
  const t = dictionary.bookings.meetingLink;
  const id = useId();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ url: string }>({ defaultValues: { url: defaultValue } });

  return (
    <form
      onSubmit={handleSubmit(({ url }) => onSave(url))}
      className="flex flex-col gap-1.5"
    >
      <Label htmlFor={id}>{t.title}</Label>
      <Input
        id={id}
        autoFocus
        inputMode="url"
        placeholder="https://meet.google.com/abc-defg-hij"
        maxLength={MEETING_URL_MAX_LENGTH}
        disabled={isSubmitting}
        aria-invalid={!!errors.url}
        aria-describedby={`${id}-hint`}
        {...register("url", {
          validate: (url) =>
            meetingUrlSchema.safeParse(url).success || t.invalid,
        })}
      />
      {errors.url && (
        <p role="alert" className="text-xs text-destructive">
          {errors.url.message}
        </p>
      )}
      <p id={`${id}-hint`} className="text-xs text-muted-foreground">
        {t.hint}
      </p>
      <div className="flex justify-end gap-1.5">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          {dictionary.common.cancel}
        </Button>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? dictionary.common.saving : dictionary.common.save}
        </Button>
      </div>
    </form>
  );
}
