import { useRef, useState } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PopoverDescription, PopoverTitle } from "@/components/ui/popover";
import { useDictionary } from "@/components/i18n-provider";
import {
  applyTheme,
  readThemeColors,
  resetTheme,
  saveTheme,
  type ThemeColor,
  type ThemeColors,
} from "@/lib/theme";
import { ColorList } from "./color-list";
import { PresetGrid } from "./preset-grid";

/** Mounts each time the picker opens, so it starts from the colors in effect. */
export function ThemePickerPanel({
  onCancel,
  onApplied,
}: {
  onCancel: () => void;
  onApplied: () => void;
}) {
  const t = useDictionary().theme;
  const [colors, setColors] = useState<ThemeColors>(readThemeColors);
  const applying = useRef(false);

  const preview = (next: ThemeColors) => {
    setColors(next);
    applyTheme(next);
  };

  const change = (color: ThemeColor, value: string) =>
    preview({ ...colors, [color]: value });

  const apply = () => {
    if (applying.current) return;
    applying.current = true;
    saveTheme(colors);
    onApplied();
  };

  const reset = () => {
    resetTheme();
    setColors(readThemeColors());
  };

  return (
    <>
      <div className="flex items-start gap-3">
        <div className="flex flex-1 flex-col gap-1">
          <PopoverTitle className="text-lg">{t.title}</PopoverTitle>
          <PopoverDescription>{t.intro}</PopoverDescription>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          className="-mt-1 -mr-2"
          aria-label={t.cancel}
          onClick={onCancel}
        >
          <X />
        </Button>
      </div>

      <PresetGrid colors={colors} onPick={preview} />

      <ColorList colors={colors} onChange={change} />

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="ghost"
          className="mr-auto text-muted-foreground"
          onClick={reset}
        >
          {t.reset}
        </Button>
        <Button variant="outline" onClick={onCancel}>
          {t.cancel}
        </Button>
        <Button onClick={apply}>{t.apply}</Button>
      </div>
    </>
  );
}
