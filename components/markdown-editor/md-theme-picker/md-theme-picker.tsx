"use client";

import { useState, type RefObject } from "react";
import { Palette } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDictionary } from "@/components/i18n-provider";
import { restoreMdTheme } from "@/lib/md-theme";
import { PALETTE_ICON_CLASS } from "./constants";
import { MdThemePanel } from "./md-theme-panel";

/**
 * Toolbar button with the Markdown color picker (see lib/md-theme/). It opens
 * over `anchor` (the toolbar) and the text below it, so the preview stays visible:
 * colors preview live there, and anything not applied is dropped on close.
 */
export function MdThemePicker({
  anchor,
}: {
  anchor: RefObject<HTMLElement | null>;
}) {
  const t = useDictionary().mdTheme;
  const [open, setOpen] = useState(false);

  const close = () => {
    restoreMdTheme();
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t.button}
            title={t.button}
          />
        }
      >
        <Palette className={PALETTE_ICON_CLASS} />
      </PopoverTrigger>
      <PopoverContent
        anchor={anchor}
        align="start"
        // Never flip beside the toolbar (over the preview): stay under it and scroll
        collisionAvoidance={{
          side: "none",
          align: "shift",
          fallbackAxisSide: "none",
        }}
        // Cover the toolbar too: more room for the picker, still clear of the preview
        sideOffset={({ anchor }) => -anchor.height}
        className="max-h-(--available-height) w-[min(380px,calc(100vw-32px))] gap-5 overflow-y-auto p-6"
      >
        <MdThemePanel onCancel={close} onApplied={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}
