import { useDictionary } from "@/components/i18n-provider";
import { themeColors, type ThemeColor, type ThemeColors } from "@/lib/theme";

/** One color input per themable color. */
export function ColorList({
  colors,
  onChange,
}: {
  colors: ThemeColors;
  onChange: (color: ThemeColor, value: string) => void;
}) {
  const t = useDictionary().theme;
  return (
    <div className="flex flex-col gap-2">
      {themeColors.map((color) => (
        <label
          key={color}
          className="flex cursor-pointer items-center gap-2.5 rounded-md p-2 ring-1 ring-border hover:bg-muted"
        >
          <input
            type="color"
            value={colors[color]}
            onChange={(e) => onChange(color, e.target.value)}
            className="size-8 shrink-0 cursor-pointer rounded-sm border-0 bg-transparent p-0"
          />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="text-sm">{t.colors[color]}</span>
            <span className="font-mono text-xs text-muted-foreground uppercase">
              {colors[color]}
            </span>
          </span>
        </label>
      ))}
    </div>
  );
}
