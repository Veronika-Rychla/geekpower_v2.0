import { sql } from "@/app/database";
import { toIso, toIsoOrNull } from "@/lib/dates";
import type { AnnouncementType, AnnouncementView } from "@/lib/types";

const ANNOUNCEMENTS_LIMIT = 100;

/** The org's announcements, newest first, with the author's current name joined from users. */
export async function getAnnouncements(
  organizationGuid: string,
): Promise<AnnouncementView[]> {
  const rows = await sql`
    SELECT a.guid, a.type, a.title, a.body, a.created_at, a.updated_at, u.first_name, u.last_name
    FROM announcements a
    JOIN users u ON u.guid = a.author_guid
    WHERE a.organization_guid = ${organizationGuid}
    ORDER BY a.created_at DESC
    LIMIT ${ANNOUNCEMENTS_LIMIT}
  `;

  return rows.map((row) => ({
    guid: row.guid as string,
    type: row.type as AnnouncementType,
    title: row.title as string,
    body: row.body as string,
    authorName: `${row.first_name} ${row.last_name}`.trim(),
    createdAt: toIso(row.created_at),
    updatedAt: toIsoOrNull(row.updated_at),
  }));
}
