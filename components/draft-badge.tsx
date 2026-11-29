import { useDictionary } from "@/components/i18n-provider";

export function DraftBadge() {
  const t = useDictionary().common;
  return (
    <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-xs font-normal text-muted-foreground">
      {t.draft}
    </span>
  );
}
