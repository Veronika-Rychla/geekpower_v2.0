import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/app/database";
import {
  extraSectionVersions,
  extraSections,
  extras,
  users,
} from "@/lib/db/schema";
import { toIso } from "@/lib/dates";
import type { SublessonVersionSummary } from "@/lib/lessons";
import { savedByName } from "@/lib/lessons/versions";

/** An Extra section's earlier versions, newest first, in the shape the editor's History menu takes. */
export async function getExtraSectionVersions(
  organizationGuid: string,
  sectionGuid: string,
): Promise<SublessonVersionSummary[]> {
  const rows = await db
    .select({
      guid: extraSectionVersions.guid,
      savedAt: extraSectionVersions.savedAt,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(extraSectionVersions)
    .innerJoin(
      extraSections,
      eq(extraSections.guid, extraSectionVersions.sectionGuid),
    )
    .innerJoin(extras, eq(extras.guid, extraSections.extraGuid))
    .leftJoin(users, eq(users.guid, extraSectionVersions.savedBy))
    .where(
      and(
        eq(extraSectionVersions.sectionGuid, sectionGuid),
        eq(extras.organizationGuid, organizationGuid),
      ),
    )
    .orderBy(desc(extraSectionVersions.savedAt));
  return rows.map((row) => ({
    guid: row.guid,
    savedAt: toIso(row.savedAt),
    savedBy: savedByName(row),
  }));
}
