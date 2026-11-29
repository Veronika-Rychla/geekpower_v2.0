"use client";

import type { NotificationSetting } from "@/lib/notifications";
import { EventRow } from "./event-row";

/** A teacher's notifications, each with its switch. */
export function NotificationEventList({
  settings,
}: {
  settings: NotificationSetting[];
}) {
  return (
    <ul className="flex flex-col gap-5">
      {settings.map((setting) => (
        <EventRow key={setting.event} {...setting} />
      ))}
    </ul>
  );
}
