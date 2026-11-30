"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";

/** The URL slug input ("Name in URL"), shared by the course, lesson and Extra dialogs and the section editor. */
export function SlugField({
  id,
  error,
  warnOnChange,
  kind,
  ...props
}: React.ComponentProps<typeof Input> & {
  id: string;
  error?: string;
  warnOnChange?: boolean;
  kind: "course" | "lesson" | "extra" | "section";
}) {
  const t = useDictionary().lessons.slug;
  const [hint, example] = {
    course: [t.hintCourse, t.exampleCourse],
    lesson: [t.hintLesson, t.exampleLesson],
    extra: [t.hintExtra, t.exampleExtra],
    section: [t.hintSection, t.exampleSection],
  }[kind];

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{t.label}</Label>
      <Input id={id} aria-invalid={!!error} className="font-mono" {...props} />
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        <p className="text-xs text-muted-foreground">
          {hint} <span className="font-mono">{example}</span>.
          {warnOnChange && ` ${t.warnOnChange}`}
        </p>
      )}
    </div>
  );
}
