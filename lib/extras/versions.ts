import "server-only";

import { sql } from "@/app/database";
import { toIso } from "@/lib/dates";
import type { SublessonVersionSummary } from "@/lib/lessons";
import { savedByName } from "@/lib/lessons/versions";

/** An Extra section's earlier versions, newest first, in the shape the editor's History menu takes. */
export async function getExtraSectionVersions(
  organizationGuid: string,
  sectionGuid: string,
): Promise<SublessonVersionSummary[]> {
  const rows = await sql`
    SELECT v.guid, v.saved_at, u.first_name, u.last_name
    FROM content.extra_section_versions v
    JOIN content.extra_sections s ON s.guid = v.section_guid
    JOIN content.extras e ON e.guid = s.extra_guid
    LEFT JOIN users u ON u.guid = v.saved_by
    WHERE v.section_guid = ${sectionGuid} AND e.organization_guid = ${organizationGuid}
    ORDER BY v.saved_at DESC
  `;
  return rows.map((row) => ({
    guid: row.guid as string,
    savedAt: toIso(row.saved_at),
    savedBy: savedByName(row),
  }));
}
