"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { createBugReport } from "@/lib/actions";
import { ScreenshotPicker } from "./screenshot-picker";
import { TextFields, type BugFields } from "./text-fields";
import { useScreenshots } from "./use-screenshots";

/** Title, description and screenshots; the page and browser are added on submit. */
export function ReportBugForm({ onSent }: { onSent: () => void }) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.bugReports;
  const screenshots = useScreenshots();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BugFields>({ defaultValues: { title: "", description: "" } });

  async function onSubmit(data: BugFields) {
    setFormError(null);
    try {
      const result = await createBugReport({
        ...data,
        screenshots: screenshots.urls,
        pageUrl: window.location.href,
        userAgent: navigator.userAgent,
      });
      if ("error" in result) {
        setFormError(result.error);
        return;
      }
      screenshots.markSent();
      onSent();
    } catch {
      setFormError(dictionary.errors.unexpected);
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t.dialogTitle}</DialogTitle>
        <DialogDescription>{t.dialogDescription}</DialogDescription>
      </DialogHeader>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <TextFields register={register} errors={errors} />
        <ScreenshotPicker {...screenshots} />

        {formError && <p className="text-sm text-destructive">{formError}</p>}

        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {common.cancel}
          </DialogClose>
          <Button
            type="submit"
            disabled={isSubmitting || screenshots.uploading}
          >
            {isSubmitting
              ? t.sending
              : screenshots.uploading
                ? common.waitForUploads
                : t.send}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
