import { desc, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { announcements, users } from "@/lib/db/schema";
import { fullName } from "@/lib/db/queries";
import { toIso, toIsoOrNull } from "@/lib/dates";
import type { AnnouncementView } from "@/lib/types";

const ANNOUNCEMENTS_LIMIT = 100;

/** The org's announcements, newest first, with the author's current name joined from users. */
export async function getAnnouncements(
  organizationGuid: string,
): Promise<AnnouncementView[]> {
  const rows = await db
    .select({
      guid: announcements.guid,
      type: announcements.type,
      title: announcements.title,
      body: announcements.body,
      createdAt: announcements.createdAt,
      updatedAt: announcements.updatedAt,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(announcements)
    .innerJoin(users, eq(users.guid, announcements.authorGuid))
    .where(eq(announcements.organizationGuid, organizationGuid))
    .orderBy(desc(announcements.createdAt))
    .limit(ANNOUNCEMENTS_LIMIT);

  return rows.map((row) => ({
    guid: row.guid,
    type: row.type,
    title: row.title,
    body: row.body,
    authorName: fullName(row),
    createdAt: toIso(row.createdAt),
    updatedAt: toIsoOrNull(row.updatedAt),
  }));
}
