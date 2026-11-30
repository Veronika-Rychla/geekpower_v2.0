"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import { ExtraForm } from "./extra-form";
import type { ExtraDialogProps } from "./types";

/** Create or edit an Extra's title, name in URL (slug) and draft state. Its sections are edited separately. */
export function ExtraDialog({ extra }: ExtraDialogProps) {
  const [open, setOpen] = useState(false);
  const t = useDictionary().extras;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {extra ? (
        <DialogTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t.editExtra}
              title={t.editExtra}
            />
          }
        >
          <Pencil className="size-3.5" />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button size="sm" />}>
          <Plus className="size-3.5" />
          {t.newExtra}
        </DialogTrigger>
      )}
      <DialogContent>
        {/* Remounted on every open so a cancelled edit doesn't linger */}
        {open && <ExtraForm extra={extra} onSuccess={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
}
