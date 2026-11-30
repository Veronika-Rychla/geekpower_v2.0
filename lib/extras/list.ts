import "server-only";

import { cache } from "react";
import { sql } from "@/app/database";
import type { AccessUser } from "@/lib/lessons/types";
import { withDisplayTitles } from "@/lib/lessons/catalog/display-titles";
import { hasTeacherAccess } from "@/lib/utils";
import type { ExtraMeta } from "./types";

interface Row {
  guid: string;
  slug: string;
  title: string;
  is_draft: boolean;
}

/**
 * The org's Extras visible to this user, in display order. Teachers get all of
 * them; students get published ones with their published sections, leaving out
 * Extras with none. Cached per request.
 */
export const getExtras = cache(
  async (user: AccessUser): Promise<ExtraMeta[]> => {
    const includeDrafts = hasTeacherAccess(user.role);
    const org = user.organizationGuid;
    const [extraRows, sectionRows] = (await Promise.all([
      sql`
        SELECT guid, slug, title, is_draft FROM content.extras
        WHERE organization_guid = ${org} AND (${includeDrafts} OR NOT is_draft)
        ORDER BY position
      `,
      sql`
        SELECT s.guid, s.extra_guid, s.slug, s.title, s.is_draft
        FROM content.extra_sections s
        JOIN content.extras e ON e.guid = s.extra_guid
        WHERE e.organization_guid = ${org} AND (${includeDrafts} OR NOT s.is_draft)
        ORDER BY s.position
      `,
    ])) as [Row[], (Row & { extra_guid: string })[]];

    const extras = extraRows.map((row) => ({
      guid: row.guid,
      slug: row.slug,
      title: row.title,
      isDraft: row.is_draft,
      sections: withDisplayTitles(
        sectionRows.filter((section) => section.extra_guid === row.guid),
      ).map((section) => ({
        guid: section.guid,
        slug: section.slug,
        title: section.title,
        displayTitle: section.displayTitle,
        isDraft: section.is_draft,
      })),
    }));
    return includeDrafts
      ? extras
      : extras.filter((extra) => extra.sections.length > 0);
  },
);

/** A single Extra, or null if it doesn't exist or this user can't access it. */
export async function getExtra(
  user: AccessUser,
  extraSlug: string,
): Promise<ExtraMeta | null> {
  const extras = await getExtras(user);
  return extras.find((extra) => extra.slug === extraSlug) ?? null;
}
