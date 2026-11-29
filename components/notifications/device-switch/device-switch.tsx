"use client";

import { useDictionary } from "@/components/i18n-provider";
import { SettingRow } from "../setting-row";
import { useDevicePush } from "./use-device-push";

/** Turns notifications on this phone or computer on and off, or says why it can't. */
export function DeviceSwitch() {
  const t = useDictionary().notifications.device;
  const { state, busy, failed, toggle } = useDevicePush();

  return (
    <div className="flex flex-col gap-2">
      <SettingRow
        label={t.label}
        description={t.states[state ?? "checking"]}
        checked={state === "on"}
        disabled={busy || (state !== "on" && state !== "off")}
        onChange={toggle}
      />
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          {t.failed}
        </p>
      )}
    </div>
  );
}
