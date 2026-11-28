import Link from "next/link";
import type { UseFormRegisterReturn } from "react-hook-form";

import { Button, buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";

interface EditorHeaderProps {
  isNew: boolean;
  draftField: UseFormRegisterReturn;
  cancelHref: string;
  isDirty: boolean;
  isSubmitting: boolean;
}

export function EditorHeader(props: EditorHeaderProps) {
  const { cancelHref, isDirty, isSubmitting } = props;
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.blog;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold">
        {props.isNew ? t.newTitle : t.editTitle}
      </h1>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            {...props.draftField}
          />
          {common.draft}
        </label>
        <Link
          href={cancelHref}
          className={buttonVariants({ variant: "outline", size: "sm" })}
          onClick={(event) => {
            if (isDirty && !window.confirm(common.discardChanges)) {
              event.preventDefault();
            }
          }}
        >
          {common.cancel}
        </Link>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? common.saving : common.save}
        </Button>
      </div>
    </div>
  );
}
