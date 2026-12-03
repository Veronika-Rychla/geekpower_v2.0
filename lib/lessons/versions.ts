import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { lessons, sublessonVersions, sublessons, users } from "@/lib/db/schema";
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

/** The full name from a row that selected `users.firstName, users.lastName` via a LEFT JOIN. */
export function savedByName(row: {
  firstName: string | null;
  lastName: string | null;
}): string | null {
  return row.firstName ? `${row.firstName} ${row.lastName}` : null;
}

/** A section's earlier versions, newest first. */
export async function getSublessonVersions(
  organizationGuid: string,
  sublessonGuid: string,
): Promise<SublessonVersionSummary[]> {
  const rows = await db
    .select({
      guid: sublessonVersions.guid,
      savedAt: sublessonVersions.savedAt,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(sublessonVersions)
    .innerJoin(sublessons, eq(sublessons.guid, sublessonVersions.sublessonGuid))
    .innerJoin(lessons, eq(lessons.guid, sublessons.lessonGuid))
    .leftJoin(users, eq(users.guid, sublessonVersions.savedBy))
    .where(
      and(
        eq(sublessonVersions.sublessonGuid, sublessonGuid),
        eq(lessons.organizationGuid, organizationGuid),
      ),
    )
    .orderBy(desc(sublessonVersions.savedAt));
  return rows.map((row) => ({
    guid: row.guid,
    savedAt: toIso(row.savedAt),
    savedBy: savedByName(row),
  }));
}
