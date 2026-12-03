import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/app/database";
import { notificationPreferences, organizations, users } from "@/lib/db/schema";
import { hasAdminAccess } from "@/lib/utils";
import { teacherEvents, type NotificationSetting } from "./events";

/**
 * A teacher's notifications and whether each is on. Goes by the teacher's own org, not
 * the one an Admin has switched to. Callers must restrict this to teachers/admins.
 */
export async function getNotificationSettings(
  userGuid: string,
): Promise<NotificationSetting[]> {
  const [[org], saved] = await Promise.all([
    db
      .select({ isMain: organizations.isMain, role: users.role })
      .from(users)
      .innerJoin(organizations, eq(organizations.guid, users.organizationGuid))
      .where(eq(users.guid, userGuid)),
    db
      .select({
        event: notificationPreferences.event,
        enabled: notificationPreferences.enabled,
      })
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userGuid, userGuid)),
  ]);
  const choices = new Map(saved.map((row) => [row.event, row.enabled]));
  return teacherEvents(
    org?.isMain === true,
    hasAdminAccess(org?.role ?? undefined),
  ).map((event) => ({
    event,
    enabled: choices.get(event) ?? true,
  }));
}
