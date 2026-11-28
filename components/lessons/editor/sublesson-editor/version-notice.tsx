import { useDictionary, useLocale } from "@/components/i18n-provider";
import { formatDateTime } from "@/lib/dates";
import { fill } from "@/lib/i18n";
import type { SublessonVersionSummary } from "@/lib/lessons";

/** Says that the form shows an earlier version. */
export function VersionNotice({
  loadedVersion,
}: {
  loadedVersion: SublessonVersionSummary;
}) {
  const t = useDictionary().editor;
  const locale = useLocale();

  return (
    <p className="rounded-md border border-primary/40 bg-primary/10 p-3 text-sm">
      {fill(loadedVersion.savedBy ? t.showingVersionBy : t.showingVersion, {
        date: formatDateTime(loadedVersion.savedAt, locale),
        name: loadedVersion.savedBy ?? "",
      })}{" "}
      {t.restoreHint}
    </p>
  );
}
