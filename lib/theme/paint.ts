import type { ThemeColors } from "./constants";
import type { themeVars } from "./theme-vars";

/** Sets colors on <html> (null = the defaults), and the `dark` class to match the ground. */
export function paintTheme(
  colors: ThemeColors | null,
  varsOf: typeof themeVars,
) {
  const root = document.documentElement;
  for (const name of Array.from(root.style)) {
    if (name.startsWith("--theme-")) root.style.removeProperty(name);
  }
  if (!colors) {
    root.classList.add("dark");
    return;
  }
  const vars = varsOf(colors);
  for (const name in vars) root.style.setProperty(name, vars[name]);
  const [r, g, b] = [1, 3, 5].map((i) =>
    parseInt(colors.bg.slice(i, i + 2), 16),
  );
  root.classList.toggle("dark", 0.299 * r + 0.587 * g + 0.114 * b <= 140);
}
