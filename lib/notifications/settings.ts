import "server-only";

import { sql } from "@/app/database";
import type { Role } from "@/lib/types";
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
    sql`
      SELECT o.is_main, u.role FROM users u
      JOIN organizations o ON o.guid = u.organization_guid
      WHERE u.guid = ${userGuid}
    `,
    sql`SELECT event, enabled FROM notification_preferences WHERE user_guid = ${userGuid}`,
  ]);
  const choices = new Map(
    saved.map((row) => [row.event as string, row.enabled as boolean]),
  );
  return teacherEvents(
    org?.is_main === true,
    hasAdminAccess(org?.role as Role | undefined),
  ).map((event) => ({
    event,
    enabled: choices.get(event) ?? true,
  }));
}
