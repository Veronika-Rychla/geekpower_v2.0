"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createAnnouncement, updateAnnouncement } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";
import { TextFields } from "./text-fields";
import { TypeField } from "./type-field";
import type { AnnouncementFields, AnnouncementFormProps } from "./types";

export function AnnouncementForm({
  guid,
  defaultValues,
  onSuccess,
}: AnnouncementFormProps) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.announcements;
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AnnouncementFields>({
    defaultValues: defaultValues ?? {
      type: "Announcement",
      title: "",
      body: "",
    },
  });

  const idPrefix = guid ? `announcement-${guid}` : "announcement-new";

  async function onSubmit(data: AnnouncementFields) {
    setFormError(null);
    const result = guid
      ? await updateAnnouncement(guid, data)
      : await createAnnouncement(data);

    if ("error" in result) {
      setFormError(result.error);
      return;
    }

    onSuccess();
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{guid ? t.editTitle : t.newTitle}</DialogTitle>
      </DialogHeader>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <TypeField id={`${idPrefix}-type`} register={register} />
        <TextFields idPrefix={idPrefix} register={register} errors={errors} />

        {formError && <p className="text-sm text-destructive">{formError}</p>}

        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {common.cancel}
          </DialogClose>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? common.saving
              : guid
                ? common.saveChanges
                : t.publish}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
