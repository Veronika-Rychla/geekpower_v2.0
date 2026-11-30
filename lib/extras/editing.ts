import "server-only";

import { sql } from "@/app/database";
import { toIso } from "@/lib/dates";
import { savedByName } from "@/lib/lessons/versions";
import type { EditableExtraSection, ExtraSummary } from "./types";

export async function getExtraSummary(
  organizationGuid: string,
  extraGuid: string,
): Promise<ExtraSummary | null> {
  const [row] = await sql`
    SELECT guid, slug, title FROM content.extras
    WHERE guid = ${extraGuid} AND organization_guid = ${organizationGuid}
  `;
  return row
    ? {
        guid: row.guid as string,
        slug: row.slug as string,
        title: row.title as string,
      }
    : null;
}

export async function getEditableExtraSection(
  organizationGuid: string,
  sectionGuid: string,
): Promise<EditableExtraSection | null> {
  const [row] = await sql`
    SELECT s.guid, s.slug, s.title, s.body, s.is_draft,
           COALESCE(s.updated_at, s.created_at) AS saved_at, u.first_name, u.last_name,
           e.guid AS extra_guid, e.slug AS extra_slug, e.title AS extra_title
    FROM content.extra_sections s
    JOIN content.extras e ON e.guid = s.extra_guid
    LEFT JOIN users u ON u.guid = s.updated_by
    WHERE s.guid = ${sectionGuid} AND e.organization_guid = ${organizationGuid}
  `;
  if (!row) {
    return null;
  }
  return {
    guid: row.guid as string,
    extra: {
      guid: row.extra_guid as string,
      slug: row.extra_slug as string,
      title: row.extra_title as string,
    },
    slug: row.slug as string,
    title: row.title as string,
    body: row.body as string,
    isDraft: row.is_draft as boolean,
    saved: { savedAt: toIso(row.saved_at), savedBy: savedByName(row) },
  };
}
