"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { updateBugReport } from "@/lib/actions";
import type { BugReport } from "@/lib/types";
import { BugStatusFields, type BugStatusValues } from "./bug-status-fields";

/** The Admin sets a report's status and a note the reporter sees. */
export function BugStatusDialog({ report }: { report: BugReport }) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.bugReports;
  const [open, setOpen] = useState(false);
  const current = (): BugStatusValues => ({
    status: report.status,
    adminNote: report.adminNote ?? "",
  });
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BugStatusValues>({ defaultValues: current() });

  async function save(values: BugStatusValues) {
    try {
      await updateBugReport(report.guid, values);
      setOpen(false);
    } catch {
      setError("root", { message: dictionary.errors.unexpected });
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) reset(current());
        setOpen(next);
      }}
    >
      <DialogTrigger
        render={
          <Button variant="admin" size="icon-sm" aria-label={t.changeStatus} />
        }
      >
        <Pencil className="size-3.5" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.changeStatus}</DialogTitle>
        </DialogHeader>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(save)}>
          <BugStatusFields id={report.guid} register={register} />
          {errors.root && (
            <p className="text-sm text-destructive">{errors.root.message}</p>
          )}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              {common.cancel}
            </DialogClose>
            <Button type="submit" variant="admin" disabled={isSubmitting}>
              {isSubmitting ? common.saving : common.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
