import "server-only";

import { and, eq, inArray, sql, type SQL } from "drizzle-orm";
import { db } from "@/app/database";
import {
  notificationPreferences,
  organizations,
  pushSubscriptions,
  users,
} from "@/lib/db/schema";
import {
  NOTIFICATION_EVENTS,
  type NotificationAudience,
  type NotificationEvent,
} from "./events";

export interface Recipient {
  userGuid: string;
  locale: string | null;
  endpoint: string;
  p256dh: string;
  auth: string;
}

/** Who is in the audience; `targetGuid` as in getRecipients. */
function inAudience(
  audience: NotificationAudience,
  targetGuid: string | null,
): SQL | undefined {
  const teacher = inArray(users.role, ["Admin", "Teacher"]);
  switch (audience) {
    case "mainTeachers":
      return and(teacher, eq(organizations.isMain, true));
    case "admins":
      return eq(users.role, "Admin");
    case "orgTeachers":
      return targetGuid === null
        ? sql`false`
        : and(teacher, eq(organizations.guid, targetGuid));
    case "student":
      return targetGuid === null
        ? sql`false`
        : and(eq(users.role, "User"), eq(users.guid, targetGuid));
  }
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
  return db
    .select({
      userGuid: users.guid,
      locale: users.locale,
      endpoint: pushSubscriptions.endpoint,
      p256dh: pushSubscriptions.p256dh,
      auth: pushSubscriptions.auth,
    })
    .from(pushSubscriptions)
    .innerJoin(users, eq(users.guid, pushSubscriptions.userGuid))
    .innerJoin(organizations, eq(organizations.guid, users.organizationGuid))
    .leftJoin(
      notificationPreferences,
      and(
        eq(notificationPreferences.userGuid, users.guid),
        eq(notificationPreferences.event, event),
      ),
    )
    .where(
      and(
        eq(users.status, "Active"),
        sql`COALESCE(${notificationPreferences.enabled}, true)`,
        inAudience(NOTIFICATION_EVENTS[event], targetGuid),
      ),
    );
}
