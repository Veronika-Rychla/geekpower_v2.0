import { Check, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";

/** Turns a teacher's list into edit mode, where the management controls show. */
export function EditToggle({
  editing,
  onToggle,
}: {
  editing: boolean;
  onToggle: () => void;
}) {
  const t = useDictionary().common;

  return (
    <Button
      variant={editing ? "default" : "outline"}
      size="sm"
      aria-pressed={editing}
      onClick={onToggle}
    >
      {editing ? (
        <Check className="size-3.5" />
      ) : (
        <Pencil className="size-3.5" />
      )}
      {editing ? t.done : t.addEdit}
    </Button>
  );
}
