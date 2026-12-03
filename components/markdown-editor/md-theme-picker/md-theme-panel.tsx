import { useRef, useState } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PopoverDescription, PopoverTitle } from "@/components/ui/popover";
import { useDictionary } from "@/components/i18n-provider";
import {
  applyMdTheme,
  readMdThemeColors,
  resetMdTheme,
  saveMdTheme,
  type MdColor,
  type MdColors,
} from "@/lib/md-theme";
import { MdColorList } from "./md-color-list";
import { MdPresetGrid } from "./md-preset-grid";

/** Mounts each time the picker opens, so it starts from the colors in effect. */
export function MdThemePanel({
  onCancel,
  onApplied,
}: {
  onCancel: () => void;
  onApplied: () => void;
}) {
  const t = useDictionary().mdTheme;
  const [colors, setColors] = useState<MdColors>(readMdThemeColors);
  const applying = useRef(false);

  const preview = (next: MdColors) => {
    setColors(next);
    applyMdTheme(next);
  };

  const change = (color: MdColor, value: string) =>
    preview({ ...colors, [color]: value });

  const apply = () => {
    if (applying.current) return;
    applying.current = true;
    saveMdTheme(colors);
    onApplied();
  };

  const reset = () => {
    resetMdTheme();
    setColors(readMdThemeColors());
  };

  return (
    <>
      <div className="flex items-start gap-3">
        <div className="flex flex-1 flex-col gap-1">
          <PopoverTitle className="text-lg">{t.title}</PopoverTitle>
          <PopoverDescription>{t.intro}</PopoverDescription>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="-mt-1 -mr-2"
          aria-label={t.cancel}
          onClick={onCancel}
        >
          <X />
        </Button>
      </div>

      <MdPresetGrid colors={colors} onPick={preview} />

      <MdColorList colors={colors} onChange={change} />

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          variant="ghost"
          className="mr-auto text-muted-foreground"
          onClick={reset}
        >
          {t.reset}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          {t.cancel}
        </Button>
        <Button type="button" onClick={apply}>
          {t.apply}
        </Button>
      </div>
    </>
  );
}
