import "server-only";

import { sql } from "@/app/database";
import { NOTIFICATION_EVENTS, type NotificationEvent } from "./events";

export interface Recipient {
  userGuid: string;
  locale: string | null;
  endpoint: string;
  p256dh: string;
  auth: string;
}

/**
 * The devices of everyone who should get this event: active users in its audience who
 * haven't switched it off. `targetGuid` is the org for "orgTeachers", the student for
 * "student", and null for "mainTeachers" and "admins".
 */
export async function getRecipients(
  event: NotificationEvent,
  targetGuid: string | null,
): Promise<Recipient[]> {
  const audience = NOTIFICATION_EVENTS[event];
  const rows = await sql`
    SELECT u.guid, u.locale, s.endpoint, s.p256dh, s.auth
    FROM push_subscriptions s
    JOIN users u ON u.guid = s.user_guid
    JOIN organizations o ON o.guid = u.organization_guid
    LEFT JOIN notification_preferences p ON p.user_guid = u.guid AND p.event = ${event}
    WHERE u.status = 'Active' AND COALESCE(p.enabled, true)
      AND CASE ${audience}::text
        WHEN 'mainTeachers' THEN u.role IN ('Admin', 'Teacher') AND o.is_main
        WHEN 'admins' THEN u.role = 'Admin'
        WHEN 'orgTeachers' THEN u.role IN ('Admin', 'Teacher') AND o.guid = ${targetGuid}::uuid
        ELSE u.role = 'User' AND u.guid = ${targetGuid}::uuid
      END
  `;
  return rows.map((row) => ({
    userGuid: row.guid as string,
    locale: row.locale as string | null,
    endpoint: row.endpoint as string,
    p256dh: row.p256dh as string,
    auth: row.auth as string,
  }));
}
