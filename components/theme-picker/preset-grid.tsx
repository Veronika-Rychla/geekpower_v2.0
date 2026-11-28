import { useDictionary } from "@/components/i18n-provider";
import {
  themeColors,
  themePresets,
  type ThemeColors,
  type ThemePreset,
} from "@/lib/theme";

export function PresetGrid({
  colors,
  onPick,
}: {
  colors: ThemeColors;
  onPick: (preset: ThemeColors) => void;
}) {
  const t = useDictionary().theme;
  return (
    <div
      className="grid grid-cols-3 gap-2"
      role="group"
      aria-label={t.presetsLabel}
    >
      {(Object.entries(themePresets) as [ThemePreset, ThemeColors][]).map(
        ([id, preset]) => (
          <button
            key={id}
            type="button"
            onClick={() => onPick(preset)}
            aria-pressed={themeColors.every((c) => colors[c] === preset[c])}
            className="flex flex-col items-start gap-1.5 rounded-md p-2 text-left text-xs ring-1 ring-border hover:bg-muted aria-pressed:ring-primary"
          >
            <span
              className="flex h-5 w-full overflow-hidden rounded-sm"
              style={{ background: preset.bg }}
            >
              <span className="flex-1" />
              <span className="w-1/3" style={{ background: preset.surface }} />
              <span className="w-1/4" style={{ background: preset.accent }} />
            </span>
            {t.presets[id]}
          </button>
        ),
      )}
    </div>
  );
}
