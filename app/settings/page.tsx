import { notFound } from "next/navigation";

import {
  DeviceSwitch,
  NotificationEventList,
} from "@/components/notifications";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDictionary } from "@/lib/dictionary";
import { getCurrentUser } from "@/lib/guards";
import { getNotificationSettings } from "@/lib/notifications";
import { hasTeacherAccess } from "@/lib/utils";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user || !hasTeacherAccess(user.role)) {
    notFound();
  }

  const [settings, dictionary] = await Promise.all([
    getNotificationSettings(user.guid),
    getDictionary(),
  ]);
  const t = dictionary.notifications;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      <h1 className="text-2xl font-semibold">{t.settingsTitle}</h1>
      <Card>
        <CardHeader>
          <CardTitle>{t.title}</CardTitle>
          <CardDescription>{t.device.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <DeviceSwitch />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t.eventsTitle}</CardTitle>
          <CardDescription>{t.eventsDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <NotificationEventList settings={settings} />
        </CardContent>
      </Card>
    </div>
  );
}
