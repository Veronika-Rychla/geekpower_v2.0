import { useDictionary } from "@/components/i18n-provider";
import {
  mdColors,
  mdThemePresets,
  type MdColors,
  type MdThemePreset,
} from "@/lib/md-theme";

/** Swatches shown for each preset: the headings, then link, bold and code. */
const swatches = ["h1", "h2", "h3", "link", "strong", "code"] as const;

export function MdPresetGrid({
  colors,
  onPick,
}: {
  colors: MdColors;
  onPick: (preset: MdColors) => void;
}) {
  const t = useDictionary().mdTheme;
  return (
    <div
      className="grid grid-cols-3 gap-2"
      role="group"
      aria-label={t.presetsLabel}
    >
      {(Object.entries(mdThemePresets) as [MdThemePreset, MdColors][]).map(
        ([id, preset]) => (
          <button
            key={id}
            type="button"
            onClick={() => onPick(preset)}
            aria-pressed={mdColors.every((c) => colors[c] === preset[c])}
            className="flex flex-col items-start gap-1.5 rounded-md p-2 text-left text-xs ring-1 ring-border hover:bg-muted aria-pressed:ring-primary"
          >
            <span className="flex h-5 w-full overflow-hidden rounded-sm">
              {swatches.map((color) => (
                <span
                  key={color}
                  className="flex-1"
                  style={{ background: preset[color] }}
                />
              ))}
            </span>
            {t.presets[id]}
          </button>
        ),
      )}
    </div>
  );
}
