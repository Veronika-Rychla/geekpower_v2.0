import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import {
  ContentFormEnd,
  SlugField,
  slugRules,
  TitleField,
} from "@/components/content-form";
import { createExtra, updateExtra } from "@/lib/actions";
import type { ExtraDialogProps, ExtraFields } from "./types";

export function ExtraForm({
  extra,
  onSuccess,
}: ExtraDialogProps & { onSuccess: () => void }) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.extras;
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<ExtraFields>({
    defaultValues: extra ?? { title: "", slug: "", isDraft: true },
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const idPrefix = extra ? `extra-${extra.guid}` : "extra-new";

  async function onSubmit(data: ExtraFields) {
    setFormError(null);
    const result = extra
      ? await updateExtra(extra.guid, data)
      : await createExtra(data);
    if ("error" in result) {
      setFormError(result.error);
      return;
    }
    onSuccess();
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{extra ? t.editExtra : t.newExtra}</DialogTitle>
        {!extra && (
          <DialogDescription>{t.newExtraDescription}</DialogDescription>
        )}
      </DialogHeader>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <TitleField id={`${idPrefix}-title`} form={form} isNew={!extra} />

        <SlugField
          id={`${idPrefix}-slug`}
          error={errors.slug?.message}
          kind="extra"
          warnOnChange={!!extra}
          {...register("slug", slugRules(dictionary.lessons.slug))}
        />

        <ContentFormEnd
          draftField={register("isDraft")}
          error={formError}
          isSubmitting={isSubmitting}
          submitLabel={extra ? common.saveChanges : t.createExtra}
        />
      </form>
    </>
  );
}
