"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ConfirmPhraseField } from "./confirm-phrase-field";
import { normalizeConfirmText } from "./lib";
import type { DeleteDialogProps } from "./types";

export function DeleteDialog({
  item,
  title,
  onDelete,
  description,
  confirmText,
  adminOnly = false,
}: DeleteDialogProps) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [isPending, startTransition] = useTransition();
  const t = useDictionary();
  const labels = t.deleteDialog.items[item];

  const phrase =
    confirmText === undefined ? null : normalizeConfirmText(confirmText);
  const confirmed = phrase === null || normalizeConfirmText(typed) === phrase;

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setTyped("");
  }

  function handleDelete() {
    if (!confirmed || isPending) return;
    startTransition(async () => {
      await onDelete();
      handleOpenChange(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.button}
            className={cn(
              adminOnly && "text-admin hover:bg-admin/10 hover:text-admin",
            )}
          />
        }
      >
        <Trash2 className="size-3.5" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>
            {fill(t.deleteDialog.body, { title })}
            {description && <> {description}</>}
          </DialogDescription>
        </DialogHeader>
        {phrase !== null && (
          <ConfirmPhraseField
            phrase={phrase}
            typed={typed}
            confirmed={confirmed}
            onType={setTyped}
            onEnter={handleDelete}
          />
        )}
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {t.common.cancel}
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending || !confirmed}
            onClick={handleDelete}
          >
            {isPending ? t.deleteDialog.deleting : t.deleteDialog.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
