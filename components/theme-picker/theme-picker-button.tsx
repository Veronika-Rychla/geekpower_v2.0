"use client";

import { useState } from "react";
import { Palette } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";
import { ThemePicker } from "./theme-picker";

/** A palette button with the picker, for when there's no user menu to open it from. */
export function ThemePickerButton() {
  const [open, setOpen] = useState(false);
  const t = useDictionary().theme;

  return (
    <ThemePicker
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="ghost" size="icon-sm" aria-label={t.button}>
          <Palette />
        </Button>
      }
    />
  );
}
