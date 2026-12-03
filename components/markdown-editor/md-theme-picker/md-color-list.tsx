import { useDictionary } from "@/components/i18n-provider";
import { mdColors, type MdColor, type MdColors } from "@/lib/md-theme";

/** One color input per Markdown element, each label drawn in its own color. */
export function MdColorList({
  colors,
  onChange,
}: {
  colors: MdColors;
  onChange: (color: MdColor, value: string) => void;
}) {
  const t = useDictionary().mdTheme;
  return (
    <div className="grid grid-cols-2 gap-2">
      {mdColors.map((color) => (
        <label
          key={color}
          className="flex cursor-pointer items-center gap-2 rounded-md p-1.5 ring-1 ring-border hover:bg-muted"
        >
          <input
            type="color"
            value={colors[color]}
            onChange={(e) => onChange(color, e.target.value)}
            className="size-7 shrink-0 cursor-pointer rounded-sm border-0 bg-transparent p-0"
          />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm" style={{ color: colors[color] }}>
              {t.colors[color]}
            </span>
            <span className="font-mono text-xs text-muted-foreground uppercase">
              {colors[color]}
            </span>
          </span>
        </label>
      ))}
    </div>
  );
}
