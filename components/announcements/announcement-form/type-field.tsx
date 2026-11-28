import type { UseFormRegister } from "react-hook-form";

import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { ANNOUNCEMENT_TYPES } from "@/lib/types";
import type { AnnouncementFields } from "./types";

export function TypeField({
  id,
  register,
}: {
  id: string;
  register: UseFormRegister<AnnouncementFields>;
}) {
  const t = useDictionary().announcements;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{t.type}</Label>
      <select
        id={id}
        className="h-9 w-full rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
        {...register("type", { required: true })}
      >
        {ANNOUNCEMENT_TYPES.map((type) => (
          <option
            key={type}
            value={type}
            className="bg-popover text-popover-foreground"
          >
            {t.types[type]}
          </option>
        ))}
      </select>
    </div>
  );
}
