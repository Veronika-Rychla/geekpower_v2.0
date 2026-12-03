import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDictionary } from "@/components/i18n-provider";
import {
  BUG_NOTE_MAX_LENGTH,
  BUG_REPORT_STATUSES,
  type BugReportStatus,
} from "@/lib/types";

interface BugStatusFieldsProps {
  id: string;
  status: BugReportStatus;
  note: string;
  onStatusChange: (status: BugReportStatus) => void;
  onNoteChange: (note: string) => void;
}

export function BugStatusFields({
  id,
  status,
  note,
  onStatusChange,
  onNoteChange,
}: BugStatusFieldsProps) {
  const t = useDictionary().bugReports;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`bug-status-${id}`}>{t.status}</Label>
        <select
          id={`bug-status-${id}`}
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value as BugReportStatus)
          }
          className="h-9 w-full rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
        >
          {BUG_REPORT_STATUSES.map((value) => (
            <option
              key={value}
              value={value}
              className="bg-popover text-popover-foreground"
            >
              {t.statuses[value]}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`bug-note-${id}`}>{t.noteLabel}</Label>
        <Textarea
          id={`bug-note-${id}`}
          rows={4}
          maxLength={BUG_NOTE_MAX_LENGTH}
          placeholder={t.notePlaceholder}
          value={note}
          onChange={(event) => onNoteChange(event.target.value)}
        />
      </div>
    </div>
  );
}
