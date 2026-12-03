import type { MdColors } from "./constants";

/** Sets the `--md-*` colors on <html> (null = the defaults from app/markdown.css). */
export function paintMdTheme(colors: MdColors | null) {
  const root = document.documentElement;
  for (const name of Array.from(root.style)) {
    if (name.startsWith("--md-")) root.style.removeProperty(name);
  }
  if (!colors) return;
  for (const [name, value] of Object.entries(colors)) {
    root.style.setProperty("--md-" + name, value);
  }
}
