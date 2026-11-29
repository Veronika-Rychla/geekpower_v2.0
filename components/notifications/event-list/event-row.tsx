import { useOptimistic, useState, useTransition } from "react";

import { useDictionary } from "@/components/i18n-provider";
import { setNotificationPreference } from "@/lib/actions";
import type { NotificationSetting } from "@/lib/notifications";
import { SettingRow } from "../setting-row";

/** One notification's switch. It flips at once and flips back if saving fails. */
export function EventRow({ event, enabled }: NotificationSetting) {
  const t = useDictionary().notifications;
  const [isPending, startTransition] = useTransition();
  const [checked, setChecked] = useOptimistic(enabled);
  const [failed, setFailed] = useState(false);

  function change(next: boolean) {
    setFailed(false);
    startTransition(async () => {
      setChecked(next);
      try {
        await setNotificationPreference(event, next);
      } catch (error) {
        console.error(error);
        setFailed(true);
      }
    });
  }

  return (
    <li className="flex flex-col gap-2">
      <SettingRow
        label={t.events[event].label}
        description={t.events[event].description}
        checked={checked}
        disabled={isPending}
        onChange={change}
      />
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          {t.saveFailed}
        </p>
      )}
    </li>
  );
}
