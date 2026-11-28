import { useDictionary } from "@/components/i18n-provider";
import { fill } from "@/lib/i18n";

interface EditorFooterProps {
  uploadError: string | null;
  uploadingCount: number;
  hint: string;
  isDirty: boolean;
}

/** Upload progress or errors (else the hint), and whether there are unsaved changes. */
export function EditorFooter({
  uploadError,
  uploadingCount,
  hint,
  isDirty,
}: EditorFooterProps) {
  const t = useDictionary().markdownEditor;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-input px-3 py-1.5 text-xs text-muted-foreground">
      {uploadError ? (
        <span className="text-destructive">{uploadError}</span>
      ) : (
        <span>
          {uploadingCount > 0
            ? fill(t.uploading, { count: uploadingCount })
            : hint}
        </span>
      )}
      {isDirty && <span>{t.unsaved}</span>}
    </div>
  );
}
