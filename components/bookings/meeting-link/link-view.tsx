import { Check, Copy, Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";

interface LinkViewProps {
  url: string | null;
  copied: boolean;
  onCopy: (url: string) => void;
  onEdit: () => void;
}

/** The saved link with copy and edit buttons, or an offer to add one. */
export function LinkView({ url, copied, onCopy, onEdit }: LinkViewProps) {
  const t = useDictionary().bookings.meetingLink;
  return (
    <>
      <span className="text-sm font-medium">{t.title}</span>
      {url ? (
        <div className="flex items-center gap-1.5">
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="min-w-0 flex-1 text-sm break-all text-primary underline underline-offset-4"
          >
            {url}
          </a>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={copied ? t.copied : t.copy}
            onClick={() => onCopy(url)}
          >
            {copied ? (
              <Check className="size-3.5" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t.edit}
            onClick={onEdit}
          >
            <Pencil className="size-3.5" />
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-1.5">
          <p className="text-sm text-muted-foreground">{t.empty}</p>
          <Button size="sm" variant="outline" onClick={onEdit}>
            <Plus className="size-3.5" />
            {t.add}
          </Button>
        </div>
      )}
    </>
  );
}
