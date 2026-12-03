"use client";

import { useState } from "react";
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
import { BugStatusFields } from "./bug-status-fields";

/** The Admin sets a report's status and a note the reporter sees. */
export function BugStatusDialog({ report }: { report: BugReport }) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.bugReports;
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(report.status);
  const [note, setNote] = useState(report.adminNote ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      await updateBugReport(report.guid, { status, adminNote: note });
      setOpen(false);
    } catch {
      setError(dictionary.errors.unexpected);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setStatus(report.status);
          setNote(report.adminNote ?? "");
          setError(null);
        }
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
        <BugStatusFields
          id={report.guid}
          status={status}
          note={note}
          onStatusChange={setStatus}
          onNoteChange={setNote}
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            {common.cancel}
          </DialogClose>
          <Button variant="admin" disabled={saving} onClick={save}>
            {saving ? common.saving : common.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
