import { notFound } from "next/navigation";

import { ChangePasswordDialog } from "@/components/change-password-dialog";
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
  if (!user) {
    notFound();
  }

  // Students have no events to choose from: they only hear about unlocked lessons.
  const [settings, dictionary] = await Promise.all([
    hasTeacherAccess(user.role) ? getNotificationSettings(user.guid) : null,
    getDictionary(),
  ]);
  const { notifications: t, changePassword } = dictionary;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      <h1 className="text-2xl font-semibold">{dictionary.settings.title}</h1>
      <Card>
        <CardHeader>
          <CardTitle>{t.title}</CardTitle>
          <CardDescription>
            {settings ? t.device.description : t.studentDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DeviceSwitch />
        </CardContent>
      </Card>
      {settings && (
        <Card>
          <CardHeader>
            <CardTitle>{t.eventsTitle}</CardTitle>
            <CardDescription>{t.eventsDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <NotificationEventList settings={settings} />
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle>{changePassword.title}</CardTitle>
          <CardDescription>{changePassword.cardDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordDialog />
        </CardContent>
      </Card>
    </div>
  );
}
