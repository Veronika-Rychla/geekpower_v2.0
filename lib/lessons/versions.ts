import "server-only";

import { sql } from "@/app/database";
import { toIso } from "@/lib/dates";

export interface SavedStamp {
  savedAt: string;
  /** Null if unknown (saved before history existed, or that user was deleted). */
  savedBy: string | null;
}

/** An earlier version of a section; its content is loaded on demand by the `getSublessonVersion` action. */
export interface SublessonVersionSummary extends SavedStamp {
  guid: string;
}

/** The full name from a row that selected `u.first_name, u.last_name` via a LEFT JOIN. */
export function savedByName(row: Record<string, unknown>): string | null {
  return row.first_name
    ? `${row.first_name as string} ${row.last_name as string}`
    : null;
}

/** A section's earlier versions, newest first. */
export async function getSublessonVersions(
  organizationGuid: string,
  sublessonGuid: string,
): Promise<SublessonVersionSummary[]> {
  const rows = await sql`
    SELECT v.guid, v.saved_at, u.first_name, u.last_name
    FROM content.sublesson_versions v
    JOIN content.sublessons s ON s.guid = v.sublesson_guid
    JOIN content.lessons l ON l.guid = s.lesson_guid
    LEFT JOIN users u ON u.guid = v.saved_by
    WHERE v.sublesson_guid = ${sublessonGuid} AND l.organization_guid = ${organizationGuid}
    ORDER BY v.saved_at DESC
  `;
  return rows.map((row) => ({
    guid: row.guid as string,
    savedAt: toIso(row.saved_at),
    savedBy: savedByName(row),
  }));
}
